"use client"

import InputField from "@/components/InputField";
import { useAuthUser } from "@/components/providers/userProvider";
import { conversationService } from "@/services/ConversationService";
import { userService } from "@/services/UserService";
import Image from "next/image";
import { userAgent } from "next/server";
import { useEffect, useState } from "react";

export default function MessagesPage () {
    const authUser = useAuthUser();

    const loadData = async () => {
        const data = await conversationService.fetchConversationsByUser(authUser.id);
    };

    useEffect(() => {
        console.log("ID de l'utilisateur :", authUser.id)
        loadData();
    }, []);   
}