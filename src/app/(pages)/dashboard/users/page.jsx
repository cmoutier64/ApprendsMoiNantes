"use client"

import { useEffect, useState } from "react";
import MenuTitleLine from "@/components/MenuTitleLine";
import { userService } from "@/services/UserService";
import toast from "react-hot-toast";

const STATUS_CONFIG = {
  ACTIF:    { label: "Actif",     badge: "badge-success", icon: "fa-circle-check" },
  SUSPENDU: { label: "Suspendu",  badge: "badge-error",   icon: "fa-ban" },
};

const ROLE_LABELS = {
  PARENT:    "Parent",
  PROFESSOR: "Professeur",
  STUDENT:   "Élève",
  ADMIN:     "Admin",
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.ACTIF;
  return (
    <span className={`badge ${cfg.badge} badge-sm font-medium gap-1`}>
      <i className={`fa-solid ${cfg.icon} text-[10px]`}></i>
      {cfg.label}
    </span>
  );
}

function ActionMenu({ user, onStatusChange }) {
  const actions = Object.entries(STATUS_CONFIG)
    .filter(([key]) => key !== user.status)
    .map(([key, cfg]) => ({ status: key, ...cfg }));

  return (
    <div className="dropdown dropdown-end">
      <button tabIndex={0} className="btn btn-ghost btn-xs">
        <i className="fa-solid fa-ellipsis-vertical"></i>
      </button>
      <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-10 w-44 p-1 shadow-lg border border-gray-100">
        {actions.map(({ status, label, icon }) => (
          <li key={status}>
            <button
              onClick={() => onStatusChange(user.id, status)}
              className="text-sm flex items-center gap-2"
            >
              <i className={`fa-solid ${icon} w-4`}></i>
              {status === "ACTIF" ? "Réactiver" : "Suspendre"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChildrenDropdown({ children }) {
  const [open, setOpen] = useState(false);
  if (children.length === 0) return null;

  return (
    <div className="mt-1">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 text-xs text-primary hover:underline"
      >
        <i className={`fa-solid fa-chevron-${open ? "up" : "down"} text-[9px]`}></i>
        {children.length} enfant{children.length > 1 ? "s" : ""}
      </button>

      {open && (
        <ul className="mt-1.5 flex flex-col gap-1 pl-2 border-l-2 border-primary/20">
          {children.map(child => (
            <li key={child.id} className="flex items-center gap-2 text-xs text-gray-600">
              <i className="fa-solid fa-child text-primary/60 w-3"></i>
              <span className="font-medium">{child.firstname}</span>
              {child.level
                ? <span className="badge badge-ghost badge-xs">{child.level}</span>
                : <span className="italic text-gray-400 text-[11px]">Classe non renseignée</span>
              }
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function UsersPannelPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("TOUS");
  const [filterRole, setFilterRole] = useState("TOUS");

  const loadUsers = async () => {
    setLoading(true);
    const data = await userService.fetchAllUsersWithProfiles();
    if (data) setUsers(data);
    setLoading(false);
  };

  useEffect(() => { loadUsers(); }, []);

  const handleStatusChange = async (userId, newStatus) => {
    const updated = await userService.updateUserStatus(userId, newStatus);
    if (updated) {
      toast.success(`Statut mis à jour : ${STATUS_CONFIG[newStatus].label}`);
      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, status: newStatus } : u)
      );
    }
  };

  const filtered = users.filter(u => {
    const children = (u.profiles || []).filter(p => p.role === "STUDENT");
    const matchSearch =
      !search ||
      `${u.firstname} ${u.lastname}`.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      children.some(c => c.firstname?.toLowerCase().includes(search.toLowerCase()));

    const matchStatus = filterStatus === "TOUS" || u.status === filterStatus;

    const matchRole =
      filterRole === "TOUS" ||
      (u.profiles || []).some(p => p.role === filterRole);

    return matchSearch && matchStatus && matchRole;
  });

  const counts = {
    TOUS:     users.length,
    ACTIF:    users.filter(u => u.status === "ACTIF").length,
    SUSPENDU: users.filter(u => u.status === "SUSPENDU").length,
  };

  return (
    <div className="flex flex-col h-[calc(100vh-168px)] min-h-0">
      <MenuTitleLine>Panneau gestion utilisateurs</MenuTitleLine>

      {/* Filtres */}
      <div className="flex flex-col gap-3 px-4 pt-2 pb-4">

        {/* Onglets statut */}
        <div className="flex gap-2 flex-wrap">
          {[
            { key: "TOUS",     label: "Tous" },
            { key: "ACTIF",    label: "Actifs" },
            { key: "SUSPENDU", label: "Suspendus" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilterStatus(key)}
              className={`btn btn-sm ${filterStatus === key ? "btn-primary text-white" : "btn-ghost border border-gray-200"}`}
            >
              {label}
              <span className={`badge badge-sm ml-1 ${filterStatus === key ? "bg-white/30 text-white" : "badge-ghost"}`}>
                {counts[key]}
              </span>
            </button>
          ))}
        </div>

        {/* Barre recherche + filtre rôle */}
        <div className="flex gap-2 flex-wrap">
          <label className="input input-bordered input-sm flex items-center gap-2 flex-1 min-w-[200px]">
            <i className="fa-solid fa-magnifying-glass text-gray-400 text-xs"></i>
            <input
              type="text"
              placeholder="Rechercher par nom, email ou prénom d'enfant…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="grow"
            />
          </label>

          <select
            className="select select-bordered select-sm"
            value={filterRole}
            onChange={e => setFilterRole(e.target.value)}
          >
            <option value="TOUS">Tous les rôles</option>
            {Object.entries(ROLE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tableau */}
      <div className="flex-1 overflow-y-auto px-4">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <span className="loading loading-spinner loading-md text-primary"></span>
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center py-10 text-gray-400 italic">Aucun utilisateur trouvé.</p>
        ) : (
          <table className="table table-sm w-full bg-white rounded-lg shadow-sm border border-gray-100">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
              <tr>
                <th>Utilisateur</th>
                <th>Email</th>
                <th>Profils</th>
                <th>Statut</th>
                <th>Inscrit le</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => {
                const nonStudentProfiles = (user.profiles || []).filter(p => p.role !== "STUDENT");
                const children = (user.profiles || []).filter(p => p.role === "STUDENT");

                return (
                  <tr key={user.id} className="hover:bg-gray-50 border-b border-gray-100 last:border-0">

                    {/* Nom */}
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 text-primary rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {(user.firstname?.[0] || "?").toUpperCase()}
                        </div>
                        <div>
                          <span className="font-medium text-sm block">
                            {[user.firstname, user.lastname].filter(Boolean).join(" ") || <span className="italic text-gray-400">Sans nom</span>}
                          </span>
                          <ChildrenDropdown children={children} />
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="text-sm text-gray-600">{user.email}</td>

                    {/* Profils (hors enfants) */}
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {nonStudentProfiles.length === 0 ? (
                          <span className="text-xs italic text-gray-400">—</span>
                        ) : (
                          nonStudentProfiles.map(p => (
                            <span key={p.id} className="badge badge-ghost badge-sm text-xs">
                              {ROLE_LABELS[p.role] || p.role}
                            </span>
                          ))
                        )}
                      </div>
                    </td>

                    {/* Statut */}
                    <td><StatusBadge status={user.status} /></td>

                    {/* Date */}
                    <td className="text-xs text-gray-500">
                      {new Date(user.created_at).toLocaleDateString("fr-FR", {
                        day: "2-digit", month: "short", year: "numeric"
                      })}
                    </td>

                    {/* Actions */}
                    <td className="text-right">
                      <ActionMenu user={user} onStatusChange={handleStatusChange} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
