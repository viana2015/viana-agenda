import z from "zod";

export const upsertPatientSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, {
    message: "O nome do paciente deve conter pelo menos 2 caracteres",
  }),
  email: z.string().email({
    message: "Email inválido",
  }),
  phoneNumber: z.string().min(1, {
    message: "O número do telefone é obrigatório",
  }),
  sex: z.enum(["male", "female"], {
    required_error: "O sexo é obrigatório",
  }),
});

export type UpsertPatientSchema = z.infer<typeof upsertPatientSchema>;
