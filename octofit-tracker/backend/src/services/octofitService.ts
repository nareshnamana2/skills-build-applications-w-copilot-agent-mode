import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function clientError(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw clientError('Activity input is required');

  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || type.trim() === ''
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes <= 0
  ) {
    throw clientError('Valid userId, teamId, type, and minutes are required');
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw clientError('Valid userId and teamId are required');
  }

  const [user, team] = await Promise.all([
    User.findById(userId),
    Team.findById(teamId),
  ]);
  if (!user || !team) throw Object.assign(new Error('User or team not found'), { status: 404 });

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input) || typeof input.name !== 'string' || input.name.trim() === '') {
    throw clientError('Team name is required');
  }
  if (typeof input.mascot !== 'string' || input.mascot.trim() === '') {
    throw clientError('Team mascot is required');
  }

  const members = Array.isArray(input.members)
    ? input.members.filter((member): member is string => typeof member === 'string' && mongoose.isValidObjectId(member))
    : [];

  return Team.create({
    name: input.name.trim(),
    mascot: input.mascot.trim(),
    members,
  });
}

export async function getLeaderboard() {
  const activities = await Activity.find().lean();
  const totals = new Map<string, number>();
  for (const activity of activities) {
    const teamId = activity.team.toString();
    totals.set(teamId, (totals.get(teamId) ?? 0) + activity.points);
  }

  const teams = await Team.find({ _id: { $in: [...totals.keys()] } }).lean();
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totals.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityType = recentActivity?.type.toLowerCase();
  const focus = activityType === 'run'
    ? 'endurance'
    : activityType === 'strength'
      ? 'strength'
      : user.fitnessGoal?.toLowerCase() || 'endurance';

  const workouts = await Workout.find({ focus }).lean();
  if (workouts.length === 0) return [];

  return workouts.map((workout) => ({
    ...workout,
    reason: recentActivity
      ? `Matches your recent ${recentActivity.type} activity and ${focus} goal`
      : `Matches your ${focus} fitness goal`,
  }));
}

export { User };
