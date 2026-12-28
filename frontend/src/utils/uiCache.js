// Non-authoritative display cache for fields that backend request DTOs accept
// but response DTOs omit (e.g. department name, course title, enrollment course link).
// All IDs and authoritative state always come directly from the backend API.

const DEPT_KEY = 'ums_dept_names';
const COURSE_KEY = 'ums_course_meta';
const ENROLL_KEY = 'ums_enrollment_meta';
const USER_KEY = 'ums_user_identity';

function readMap(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}

function writeMap(key, map) {
  try {
    localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function saveDeptName(id, name) {
  if (!id || !name) return;
  const map = readMap(DEPT_KEY);
  map[id] = name;
  writeMap(DEPT_KEY, map);
}

export function getDeptName(id) {
  return id ? readMap(DEPT_KEY)[id] || null : null;
}

export function saveCourseMeta(id, meta) {
  if (!id || !meta) return;
  const map = readMap(COURSE_KEY);
  map[id] = { ...(map[id] || {}), ...meta };
  writeMap(COURSE_KEY, map);
}

export function getCourseMeta(id) {
  return id ? readMap(COURSE_KEY)[id] || null : null;
}

export function saveEnrollmentMeta(enrollmentId, meta) {
  if (!enrollmentId || !meta) return;
  const map = readMap(ENROLL_KEY);
  map[enrollmentId] = { ...(map[enrollmentId] || {}), ...meta };
  writeMap(ENROLL_KEY, map);
}

export function getEnrollmentMeta(enrollmentId) {
  return enrollmentId ? readMap(ENROLL_KEY)[enrollmentId] || null : null;
}

export function saveUserIdentity(user) {
  if (!user) return;
  const map = readMap(USER_KEY);
  if (user.id) {
    map[user.id] = {
      ...(map[user.id] || {}),
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
    };
  }
  if (user.email) {
    map[String(user.email).toLowerCase()] = {
      ...(map[String(user.email).toLowerCase()] || {}),
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
    };
  }
  writeMap(USER_KEY, map);
}

export function getUserIdentity(email) {
  if (!email) return null;
  return readMap(USER_KEY)[String(email).toLowerCase()] || null;
}
