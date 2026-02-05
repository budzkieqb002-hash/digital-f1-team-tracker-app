import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';

const TEAMS_COLLECTION = 'teams';
const RACES_COLLECTION = 'races';
const STANDINGS_DOC = 'standings/current';

const DEFAULT_TEAMS = [
  { id: 'MC', name: 'McLaren', color: '#FFB800', textColor: '#000' },
  { id: 'SF', name: 'Ferrari', color: '#DC0000', textColor: '#fff' },
  { id: 'RB', name: 'Red Bull', color: '#0600EF', textColor: '#fff' },
  { id: 'W', name: 'Williams', color: '#005AFF', textColor: '#fff' },
];

/** Teams */
export async function getTeams() {
  const snapshot = await getDocs(collection(db, TEAMS_COLLECTION));
  if (snapshot.empty) {
    await seedTeams();
    return getTeams();
  }
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function seedTeams() {
  const batch = writeBatch(db);
  for (const team of DEFAULT_TEAMS) {
    batch.set(doc(db, TEAMS_COLLECTION, team.id), {
      name: team.name,
      color: team.color,
      textColor: team.textColor,
    });
  }
  await batch.commit();
  return DEFAULT_TEAMS;
}

/** Standings: { teamLevels: { [teamId]: number }, order: string[] } */
export async function getStandings() {
  const ref = doc(db, STANDINGS_DOC);
  const snap = await getDoc(ref);
  if (!snap.exists()) return { teamLevels: {}, order: [] };
  return snap.data();
}

export async function saveStandings(teamLevels, order) {
  await setDoc(doc(db, STANDINGS_DOC), {
    teamLevels: teamLevels || {},
    order: order || [],
    updatedAt: new Date().toISOString(),
  });
}

/** Races */
export async function getRaces() {
  const snapshot = await getDocs(collection(db, RACES_COLLECTION));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addRace(race) {
  const ref = await addDoc(collection(db, RACES_COLLECTION), {
    name: race.name,
    date: race.date || '',
    circuit: race.circuit || '',
    status: race.status || 'upcoming',
    result: race.result || [],
    createdAt: new Date().toISOString(),
  });
  return { id: ref.id, ...race };
}

export async function updateRace(id, updates) {
  await setDoc(
    doc(db, RACES_COLLECTION, id),
    { ...updates, updatedAt: new Date().toISOString() },
    { merge: true }
  );
}
