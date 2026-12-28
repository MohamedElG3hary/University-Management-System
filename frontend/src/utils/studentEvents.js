export const STUDENT_GRADES_UPDATED_EVENT = 'ums:student-grades-updated';

export const notifyStudentGradesUpdated = () => {
  window.dispatchEvent(new Event(STUDENT_GRADES_UPDATED_EVENT));
};
