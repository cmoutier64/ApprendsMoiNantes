"use client"

import { useAuthUser } from "@/components/providers/userProvider";
import { conversationService } from "@/services/ConversationService";
import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { profileService } from "@/services/ProfileService";
import Title from "@/components/Title";

export default function MessagesPage() {
    const authUser = useAuthUser();
    const router = useRouter();
    const searchParams = useSearchParams();
    const profIdParam = searchParams.get("profId");
    const [conversations, setConversations] = useState([]);
    const [selectedConvId, setSelectedConvId] = useState(null);
    const [tempProf, setTempProf] = useState(null); // Pour la conv fantôme
    const [messages, setMessages] = useState([]);
    const [loadingConvs, setLoadingConvs] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [newMessage, setNewMessage] = useState("");
    const messagesEndRef = useRef(null);

    // --- Scrollbar fix ---
    useEffect(() => {
        const originalStyle = window.getComputedStyle(document.body).overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = originalStyle;
        };
    }, []);

    // --- Load conversations ---
    const loadConversations = async () => {
        setLoadingConvs(true);
        const data = await conversationService.fetchConversationsByProfile(authUser.profile_id);
        
        let allConvs = data || [];
        
        // Gérer le profId en paramètre (conv fantôme)
        if (profIdParam) {
            const existing = allConvs.find(c => 
                (c.prof_id == profIdParam && c.parent_id == authUser.profile_id) ||
                (c.prof_id == authUser.profile_id && c.parent_id == profIdParam)
            );
            
            if (existing) {
                setSelectedConvId(existing.id);
            } else {
                // Créer une "ghost" conv
                const profProfile = await profileService.fetchProfileById(profIdParam);
                if (profProfile) {
                    const ghostConv = {
                        id: `temp-${profIdParam}`,
                        isTemp: true,
                        other_profile_name: profProfile.firstname, // On assume qu'on a le prénom
                        other_profile_pic: profProfile.profile_pic,
                        prof_id: profIdParam,
                        parent_id: authUser.profile_id
                    };
                    allConvs = [ghostConv, ...allConvs];
                    setSelectedConvId(ghostConv.id);
                }
            }
        }
        
        setConversations(allConvs);
        setLoadingConvs(false);
    };

    useEffect(() => {
        if (!authUser?.profile_id) return;
        loadConversations();
    }, [authUser]);

    // --- Load messages for selected conversation ---
    const loadMessages = async (convId) => {
        if (!convId || String(convId).startsWith("temp-")) { 
            setMessages([]); 
            return; 
        }
        setLoadingMessages(true);
        const msgs = await conversationService.fetchMessages(convId);
        setMessages(msgs || []);

        const unreadMsgs = msgs?.filter(m => Number(m.sender_id) !== Number(authUser?.profile_id) && m.is_read === false);
        if (unreadMsgs?.length > 0 && authUser?.profile_id) {
            await conversationService.markAsRead(convId, authUser.profile_id);
            setConversations(prev => prev.map(c => 
                c.id === convId ? { ...c, last_message_is_read: true } : c
            ));
            window.dispatchEvent(new Event("messageRead"));
        }

        setLoadingMessages(false);
    };

    useEffect(() => {
        loadMessages(selectedConvId);
    }, [selectedConvId]);

    // --- Socket.io real-time ---
    useEffect(() => {
        if (!authUser?.profile_id) return;
        // initialise le socket avec callback
        const socket = conversationService.initSocket(authUser.profile_id, (msg) => {
            // si le message appartient à la conversation ouverte
            if (msg.conversation_id === selectedConvId) {
                setMessages(prev => {
                    if (prev.find(m => m.id === msg.id)) return prev;
                    return [...prev, msg];
                });
            }
            // update le dernier message dans sidebar
            setConversations(prev =>
                prev.map(conv =>
                    conv.id === msg.conversation_id
                        ? { ...conv, last_message_content: msg.content, last_message_date: msg.created_at }
                        : conv
                )
            );
        });

        // cleanup
        return () => conversationService.disconnectSocket();
    }, [authUser, selectedConvId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const formatRelativeDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        if (diffInSeconds < 60) return "À l'instant";
        if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
        if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`;
        if (diffInSeconds < 604800) return `Il y a ${Math.floor(diffInSeconds / 86400)} j`;
        return date.toLocaleDateString('fr-FR');
    };

    const formatSeparatorDate = (dateString) => {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return "Aujourd'hui";
        } else if (date.toDateString() === yesterday.toDateString()) {
            return "Hier";
        } else {
            return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
        }
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedConvId || !authUser?.profile_id) return;

        let currentConvId = selectedConvId;
        let convToUse = selectedConversation;

        try {
            // 0️⃣ Si conv fantôme -> Créer la conv réelle d'abord
            if (String(currentConvId).startsWith("temp-") && selectedConversation?.isTemp) {
                const createdConv = await conversationService.createConversation(
                    selectedConversation.prof_id,
                    selectedConversation.parent_id
                );
                if (!createdConv) return;
                currentConvId = createdConv.id;
                // On met à jour l'ID local pour la suite
                setSelectedConvId(currentConvId);
                // On a besoin du nom pour le header mobile
                convToUse = { ...createdConv, other_profile_name: selectedConversation.other_profile_name, other_profile_pic: selectedConversation.other_profile_pic };
            }

            // 1️⃣ Enregistrer sur serveur
            const savedMsg = await conversationService.sendMessage(
                currentConvId,
                authUser.profile_id,
                newMessage
            );

            if (savedMsg) {
                // On n'ajoute manuellement que si ce n'était pas une conversation fantôme
                // Car sinon `loadMessages` va se déclencher via `setSelectedConvId` et tout recharger proprement
                if (!String(selectedConvId).startsWith("temp-")) {
                    setMessages(prev => {
                        if (prev.find(m => m.id === savedMsg.id)) return prev;
                        return [...prev, savedMsg];
                    });
                }
                
                setNewMessage("");

                // ⚡ faut passer le destinataire (l'autre user) au socket
                const otherUserId = Number(convToUse.prof_id) === Number(authUser.profile_id)
                    ? convToUse.parent_id 
                    : convToUse.prof_id; 
                    
                conversationService.emitMessage(savedMsg, otherUserId);

                await loadConversations();
            }
        } catch (err) {
            console.error("Erreur envoi message :", err);
        }
    };

    const selectedConversation = conversations.find(c => c.id === selectedConvId);

    if (loadingConvs && !conversations.length) {
        return <div className="p-4 text-center">Chargement...</div>;
    }

    return (
        <div className="fixed inset-0 top-16 bg-white overflow-hidden flex font-sans">
            
            {/* SIDEBAR */}
            <div className={`w-full md:w-[30%] flex-col border-r border-gray-200 bg-white h-full ${selectedConvId ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-10 pb-4 shrink-0">
                    <Title>Conversations</Title>
                </div>
                <div className="flex-1 overflow-y-auto px-10 pb-4 space-y-2">
                    {conversations.length === 0 ? (
                        <div className="p-4 text-center text-accent">Aucune conversation</div>
                    ) : (
                        conversations.map((conv) => {
                            const isSelected = conv.id === selectedConvId;
                            const isUnread = conv.last_message_is_read === false && Number(conv.last_message_sender_id) !== Number(authUser?.profile_id);

                            return (
                                <div
                                    key={conv.id}
                                    onClick={() => setSelectedConvId(conv.id)}
                                    className={`flex items-center gap-3 p-3 cursor-pointer transition-all rounded-xl shadow-sm border
                                        ${isSelected
                                            ? 'bg-primary border-primary text-white'
                                            : isUnread 
                                                ? 'bg-primary/10 border-primary/20 hover:bg-primary/20 text-neutral' 
                                                : 'bg-primary/5 border-transparent hover:bg-primary/30 text-neutral'}
                                    `}
                                >
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shrink-0 border-2 overflow-hidden
                                        ${isSelected ? 'bg-white text-primary border-white' : 'bg-white text-neutral border-gray-200'}
                                    `}>
                                        <img src={conv.other_profile_pic ? (conv.other_profile_pic.includes('?') ? conv.other_profile_pic : `${conv.other_profile_pic}?t=${new Date().getTime()}`) : "/profil_icon.svg"} alt="photo de profil" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline">
                                            <h3 className={`text-sm truncate ${isUnread && !isSelected ? 'font-extrabold text-primary' : 'font-bold'}`}>
                                                {conv.other_profile_name}
                                                {isUnread && !isSelected && <span className="ml-2 inline-block w-2.5 h-2.5 bg-orange-500 rounded-full" title="Message non lu"></span>}
                                            </h3>
                                            {conv.last_message_date && (
                                                <span className={`text-[10px] whitespace-nowrap ml-2 ${isSelected ? 'text-white/80' : isUnread ? 'text-primary font-bold' : 'text-accent'}`}>
                                                    {formatRelativeDate(conv.last_message_date)}
                                                </span>
                                            )}
                                        </div>
                                        <p className={`text-xs truncate ${isSelected ? 'text-white/90' : isUnread ? 'text-neutral font-bold' : 'text-neutral'}`}>
                                            {conv.last_message_content || "Aucun message"}
                                        </p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* MAIN CHAT */}
            <div className={`flex-1 flex flex-col h-full bg-gray-50 ${!selectedConvId ? 'hidden md:flex' : 'flex'}`}>
                {selectedConvId ? (
                    <>
                        {/* Header Mobile */}
                        <div className="md:hidden p-4 bg-white border-b flex items-center gap-2 shrink-0">
                             <button onClick={() => setSelectedConvId(null)} className="text-neutral font-medium">← Retour</button>
                             <div className="w-8 h-8 rounded-full ml-2 border border-gray-200 overflow-hidden shrink-0">
                                 <img src={selectedConversation?.other_profile_pic ? (selectedConversation.other_profile_pic.includes('?') ? selectedConversation.other_profile_pic : `${selectedConversation.other_profile_pic}?t=${new Date().getTime()}`) : "/profil_icon.svg"} alt="photo de profil" className="w-full h-full object-cover" />
                             </div>
                            <span className="font-bold truncate">{selectedConversation?.other_profile_name}</span>
                        </div>

                        {/* MESSAGES (SCROLL) */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-3">
                            {loadingMessages ? (
                                <div className="text-center py-10 text-accent">Chargement...</div>
                            ) : messages.length === 0 ? (
                                <div className="text-center py-10 text-accent">Début de la conversation</div>
                            ) : (
                                <>
                                    {messages.map((msg, idx) => {
                                        const isMe = Number(msg.sender_id) === Number(authUser?.profile_id);
                                        const msgDate = new Date(msg.created_at);
                                        const prevMsgDate = idx > 0 ? new Date(messages[idx - 1].created_at) : null;
                                        
                                        const showDate = !prevMsgDate || msgDate.toDateString() !== prevMsgDate.toDateString();

                                        return (
                                            <div key={idx} className="flex flex-col">
                                                {showDate && (
                                                    <div className="text-center my-6">
                                                        <span className="text-[10px] font-bold text-accent uppercase tracking-wider px-4 py-1.5 bg-white rounded-full border shadow-sm">
                                                            {formatSeparatorDate(msg.created_at)}
                                                        </span>
                                                    </div>
                                                )}
                                                <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[75%] px-6 pt-4 pb-2 rounded-[2rem] text-sm shadow-sm
                                                        ${isMe ? 'bg-primary text-white rounded-br-sm' : 'bg-white text-neutral rounded-bl-sm'}`}
                                                    >
                                                        <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                                        <div className={`text-[10px] text-right mt-1 ${isMe ? 'text-white/80' : 'text-accent'}`}>
                                                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* INPUT (FIXE) */}
                        <div className="p-6 bg-gray-50 shrink-0 pb-8 md:pb-6">
                            <div className="bg-white rounded-[2rem] shadow-sm p-2 flex items-center gap-2">
                                <input
                                    type="text"
                                    placeholder="Écrivez votre message..."
                                    className="flex-1 bg-transparent border-none px-6 py-3 focus:outline-none text-neutral placeholder-accent"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                                />
                                <button
                                    onClick={handleSendMessage}
                                    className={`bg-primary ${newMessage.trim() ? "opacity-100" : "opacity-50"} text-white rounded-full cursor-pointer p-3 w-12 h-12 flex items-center justify-center hover:bg-primary/90 transition-colors shadow-md shrink-0`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-0.5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center p-6 h-full">
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 max-w-md text-center">
                            <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-12 h-12">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-neutral mb-3">Messagerie vide.</h2>
                            <p className="text-accent mb-8 leading-relaxed">
                                Sélectionnez une conversation ou commencez en une avec un professeur.
                            </p>
                            <button
                                className="px-6 py-3 btn btn-primary text-white font-medium rounded-lg transition-colors shadow-sm cursor-pointer"
                                onClick={() => router.push('/search')} 
                            >
                                Rechercher un professeur
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}