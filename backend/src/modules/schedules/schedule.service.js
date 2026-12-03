import {
  createSchedule,
  deleteScheduleById,
  findAllSchedules,
  findScheduleById,
  updateScheduleById,
} from "./schedule.repository.js";

export const getAllSchedules = async (options) => findAllSchedules(options);
export const getScheduleById = async (id) => findScheduleById(id);
export const addSchedule = async (scheduleData) => createSchedule(scheduleData);
export const editSchedule = async (id, scheduleData) => updateScheduleById(id, scheduleData);
export const removeSchedule = async (id) => deleteScheduleById(id);
