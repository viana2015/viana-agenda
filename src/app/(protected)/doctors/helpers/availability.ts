import "dayjs/locale/pt-br";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

import { doctorsTable } from "@/db/schema";

dayjs.extend(utc);
dayjs.locale("pt-br");

export const getAvailability = (doctor: typeof doctorsTable.$inferSelect) => {
  const from = dayjs()
    .utc()
    .day(doctor.availableFromWeekDay)
    .set("hour", parseInt(doctor.availableFromTime.split(":")[0]))
    .set("minute", parseInt(doctor.availableFromTime.split(":")[1]))
    .set("second", parseInt(doctor.availableFromTime.split(":")[2]))
    .local();

  const to = dayjs()
    .utc()
    .day(doctor.availableToWeekDay)
    .set("hour", parseInt(doctor.availableToTime.split(":")[0]))
    .set("minute", parseInt(doctor.availableToTime.split(":")[1]))
    .set("second", parseInt(doctor.availableToTime.split(":")[2]))
    .local();

  return {
    from,
    to,
  };
};

// Nova função para obter os dias específicos da disponibilidade
export const getAvailableDaysText = (
  doctor: typeof doctorsTable.$inferSelect,
): string => {
  const dayNames = [
    "Domingo",
    "Segunda",
    "Terça",
    "Quarta",
    "Quinta",
    "Sexta",
    "Sábado",
  ];

  // Usar detailedAvailability se disponível, senão usar campos antigos
  if (doctor.detailedAvailability && doctor.detailedAvailability.length > 0) {
    const days = doctor.detailedAvailability
      .map((schedule) => dayNames[schedule.dayOfWeek])
      .sort((a, b) => {
        // Ordenar pelos dias da semana
        const aIndex = dayNames.indexOf(a);
        const bIndex = dayNames.indexOf(b);
        return aIndex - bIndex;
      });

    if (days.length === 1) {
      return days[0];
    } else if (days.length === 2) {
      return `${days[0]} e ${days[1]}`;
    } else {
      return `${days.slice(0, -1).join(", ")} e ${days[days.length - 1]}`;
    }
  } else {
    // Fallback para campos antigos
    const fromDay = doctor.availableFromWeekDay;
    const toDay = doctor.availableToWeekDay;

    if (fromDay === toDay) {
      return dayNames[fromDay];
    } else {
      return `${dayNames[fromDay]} e ${dayNames[toDay]}`;
    }
  }
};

// Função para obter horários formatados
export const getAvailableTimeText = (
  doctor: typeof doctorsTable.$inferSelect,
): string => {
  // Usar detailedAvailability se disponível e todos os horários forem iguais
  if (doctor.detailedAvailability && doctor.detailedAvailability.length > 0) {
    const firstSchedule = doctor.detailedAvailability[0];
    const allSameTime = doctor.detailedAvailability.every(
      (schedule) =>
        schedule.fromTime === firstSchedule.fromTime &&
        schedule.toTime === firstSchedule.toTime,
    );

    if (allSameTime) {
      const fromTime = firstSchedule.fromTime.substring(0, 5);
      const toTime = firstSchedule.toTime.substring(0, 5);
      return `${fromTime} às ${toTime}`;
    } else {
      return "Horários variados";
    }
  } else {
    // Fallback para campos antigos
    const fromTime = doctor.availableFromTime.substring(0, 5);
    const toTime = doctor.availableToTime.substring(0, 5);
    return `${fromTime} às ${toTime}`;
  }
};

// Função para obter disponibilidade detalhada
export const getDetailedAvailability = (
  doctor: typeof doctorsTable.$inferSelect,
) => {
  if (doctor.detailedAvailability && doctor.detailedAvailability.length > 0) {
    return doctor.detailedAvailability;
  } else {
    // Fallback: converter campos antigos para formato detalhado
    const fromDay = doctor.availableFromWeekDay;
    const toDay = doctor.availableToWeekDay;

    if (fromDay === toDay) {
      return [
        {
          dayOfWeek: fromDay,
          fromTime: doctor.availableFromTime,
          toTime: doctor.availableToTime,
        },
      ];
    } else {
      return [
        {
          dayOfWeek: fromDay,
          fromTime: doctor.availableFromTime,
          toTime: doctor.availableToTime,
        },
        {
          dayOfWeek: toDay,
          fromTime: doctor.availableFromTime,
          toTime: doctor.availableToTime,
        },
      ];
    }
  }
};
