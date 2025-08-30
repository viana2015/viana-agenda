import z from "zod";

export const upsertAppointmentSchema = z.object({
  id: z.string().uuid().optional(),
  patientId: z.string().min(1, {
    message: "Selecione um paciente",
  }),
  doctorId: z.string().min(1, {
    message: "Selecione um médico",
  }),
  appointmentPrice: z.number().min(1, {
    message: "O preço da consulta deve ser maior que 0",
  }),
  date: z.date({
    message: "Selecione uma data",
  }),
  time: z.string().min(1, {
    message: "Selecione um horário",
  }),
});

export type UpsertAppointmentSchema = z.infer<typeof upsertAppointmentSchema>;
