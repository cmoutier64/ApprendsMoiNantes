import { SessionDAO } from '@/dao/SessionDao';
import { DisponibilityDAO } from '@/dao/DisponibilityDao';
import { UserDAO } from '@/dao/UserDao';
import { cookies } from 'next/headers';

/** Retourne la session décodée du cookie authToken, ou null. */
async function getAuthSession() {
  const token = (await cookies()).get('authToken')?.value;
  if (!token) return null;
  try { return JSON.parse(Buffer.from(token, 'base64').toString('utf-8')); }
  catch { return null; }
}

/**
 * @swagger
 * /api/sessions:
 *   get:
 *     tags:
 *       - Sessions
 *     summary: Lister toutes les sessions
 *     description: Retourne toutes les sessions, ou celles d'un professeur si profId est fourni.
 *     responses:
 *       200:
 *         description: Liste des sessions
 *       500:
 *         description: Server error
 */
// GET /api/sessions
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const profId = searchParams.get("profId");
    
    let sessions;
    if (profId) {
       sessions = await SessionDAO.getByProfId(profId);
    } else {
       sessions = await SessionDAO.getAllSessions();
    }
    
    return new Response(JSON.stringify(sessions), { status: 200 });
  } catch (err) {
    console.error("GET /sessions", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/sessions:
 *   post:
 *     tags:
 *       - Sessions
 *     summary: Créer une session
 *     description: Crée une nouvelle session après validation (disponibilité + absence de chevauchement)
 */
// POST /api/sessions
export async function POST(req) {
  try {
    // Vérifier que le compte de l'utilisateur connecté n'est pas suspendu
    const authSession = await getAuthSession();
    if (authSession?.id) {
      const currentUser = await UserDAO.getUserById(authSession.id);
      if (currentUser?.status === 'SUSPENDU') {
        return new Response(
          JSON.stringify({ error: "Votre compte est suspendu. Vous ne pouvez pas créer de session." }),
          { status: 403 }
        );
      }
    }

    const data = await req.json();
    const { prof_id, parent_id, student_id, subject_id, start_time, end_time, visio, price } = data;

    if (!prof_id || !start_time || !end_time) {
        return new Response(JSON.stringify({ error: "Les champs prof_id, start_time et end_time sont requis." }), { status: 400 });
    }

    // 1. Vérifier que le créneau est dans une disponibilité
    const disponibilities = await DisponibilityDAO.getByProfId(prof_id);
    const sessStart = new Date(start_time).getTime();
    const sessEnd = new Date(end_time).getTime();

    let isAvailable = false;
    for (const dispo of disponibilities) {
      if (dispo.is_recurring) {
         const baseItemStart = new Date(dispo.start_time);
         const baseItemEnd = new Date(dispo.end_time);
         for (let i = 0; i < 52; i++) {
            const instStart = new Date(baseItemStart.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime();
            const instEnd = new Date(baseItemEnd.getTime() + i * 7 * 24 * 60 * 60 * 1000).getTime();
            if (sessStart >= instStart && sessEnd <= instEnd) {
                isAvailable = true;
                break;
            }
         }
      } else {
         const dispoStart = new Date(dispo.start_time).getTime();
         const dispoEnd = new Date(dispo.end_time).getTime();
         if (sessStart >= dispoStart && sessEnd <= dispoEnd) {
             isAvailable = true;
         }
      }
      if (isAvailable) break;
    }

    if (!isAvailable) {
        return new Response(JSON.stringify({ error: "Le créneau n'est pas inclus dans vos disponibilités existantes." }), { status: 400 });
    }

    // 2. Vérifier l'absence de chevauchement avec une autre session existante
    const existingSessions = await SessionDAO.getByProfId(prof_id);
    let hasOverlap = false;

    for (const session of existingSessions) {
        if (session.status !== 'VALIDEE') continue;

        const existStart = new Date(session.start_time).getTime();
        const existEnd = new Date(session.end_time).getTime();
        
        // Formule de chevauchement = (A.start < B.end) ET (A.end > B.start)
        if (sessStart < existEnd && sessEnd > existStart) {
            hasOverlap = true;
            break;
        }
    }

    if (hasOverlap) {
        return new Response(JSON.stringify({ error: "Une session validée est déjà programmée sur ce créneau." }), { status: 400 });
    }

    // 3. Création la session
    const newSession = await SessionDAO.createSessionByProfId({
      parent_id,
      subject_id,
      start_time,
      end_time,
      visio,
      price
    }, prof_id);

    // 4. Lier l'étudiant à la session (si pas fourni, on suppose que le parent_id est l'étudiant, utile si on est un adulte)
    const activeStudentId = student_id || parent_id;
    if (activeStudentId && newSession) {
        await SessionDAO.registerProfileInSession({ profile_id: activeStudentId }, newSession.id);
    }

    return new Response(JSON.stringify(newSession), { status: 201 });
  } catch (err) {
    console.error("POST /sessions error:", err);
    return new Response(JSON.stringify({ error: "Erreur serveur lors de la création de la session." }), { status: 500 });
  }
}
