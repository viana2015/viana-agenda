import z from "zod";

export const upsertDoctorSchema = z
  .object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(2, {
      message: "O nome do médico deve conter pelo menos 2 caracteres",
    }),
    specialty: z.string().trim().min(2, {
      message: "A especialidade do médico deve conter pelo menos 2 caracteres",
    }),
    appointmentPrice: z.number().min(1, {
      message: "O preço da consulta deve ser maior que 0",
    }),
    availableFromWeekDay: z.number().min(0).max(6),
    availableToWeekDay: z.number().min(0).max(6),
    availableFromTime: z.string().min(1, {
      message: "O horário de atendimento é obrigatório",
    }),
    availableToTime: z.string().min(1, {
      message: "O horário de atendimento é obrigatório",
    }),
    // Nova coluna para disponibilidade detalhada
    detailedAvailability: z
      .array(
        z.object({
          dayOfWeek: z.number().min(0).max(6),
          fromTime: z.string(),
          toTime: z.string(),
        }),
      )
      .optional(),
  })
  .refine(
    (value) => {
      if (value.availableFromTime < value.availableToTime) {
        return true;
      }
      return false;
    },
    {
      message:
        "O horário de atendimento final deve ser maior que o horário de atendimento inicial.",
      path: ["availableToTime"],
    },
  );

export type UpsertDoctorSchema = z.infer<typeof upsertDoctorSchema>;
