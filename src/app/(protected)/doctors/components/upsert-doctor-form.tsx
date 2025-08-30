"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, ClockIcon, TrashIcon } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { NumericFormat } from "react-number-format";
import { toast } from "sonner";
import z from "zod";

import { upsertDoctor } from "@/actions/upsert-doctor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { doctorsTable } from "@/db/schema";

import { medicalSpecialties } from "../constants";

// Dias da semana para o MultiSelect
const weekDaysOptions = [
  { label: "Domingo", value: "0", icon: CalendarIcon },
  { label: "Segunda-feira", value: "1", icon: CalendarIcon },
  { label: "Terça-feira", value: "2", icon: CalendarIcon },
  { label: "Quarta-feira", value: "3", icon: CalendarIcon },
  { label: "Quinta-feira", value: "4", icon: CalendarIcon },
  { label: "Sexta-feira", value: "5", icon: CalendarIcon },
  { label: "Sábado", value: "6", icon: CalendarIcon },
];

// Horários disponíveis
const timeOptions = [
  {
    group: "Manhã",
    options: [
      "05:00:00",
      "05:30:00",
      "06:00:00",
      "06:30:00",
      "07:00:00",
      "07:30:00",
      "08:00:00",
      "08:30:00",
      "09:00:00",
      "09:30:00",
      "10:00:00",
      "10:30:00",
      "11:00:00",
      "11:30:00",
      "12:00:00",
      "12:30:00",
    ],
  },
  {
    group: "Tarde",
    options: [
      "13:00:00",
      "13:30:00",
      "14:00:00",
      "14:30:00",
      "15:00:00",
      "15:30:00",
      "16:00:00",
      "16:30:00",
      "17:00:00",
      "17:30:00",
      "18:00:00",
      "18:30:00",
    ],
  },
  {
    group: "Noite",
    options: [
      "19:00:00",
      "19:30:00",
      "20:00:00",
      "20:30:00",
      "21:00:00",
      "21:30:00",
      "22:00:00",
      "22:30:00",
      "23:00:00",
      "23:30:00",
    ],
  },
];

// Interface para configuração de horários por dia
interface DaySchedule {
  dayOfWeek: string;
  fromTime: string;
  toTime: string;
}

// Schema de validação
const doctorFormSchema = z
  .object({
    name: z.string().trim().min(2, {
      message: "O nome do médico deve conter pelo menos 2 caracteres",
    }),
    specialty: z.string().trim().min(2, {
      message: "A especialidade do médico deve conter pelo menos 2 caracteres",
    }),
    appointmentPrice: z.number().min(1, {
      message: "O preço da consulta deve ser maior que 0",
    }),
    selectedDays: z.array(z.string()).min(1, {
      message: "Selecione pelo menos um dia da semana",
    }),
    daySchedules: z
      .array(
        z.object({
          dayOfWeek: z.string(),
          fromTime: z.string().min(1, "Horário inicial é obrigatório"),
          toTime: z.string().min(1, "Horário final é obrigatório"),
        }),
      )
      .min(1, "Configure os horários para os dias selecionados"),
  })
  .refine(
    (data) => {
      // Validar se todos os dias selecionados têm horários configurados
      return data.selectedDays.every((day) =>
        data.daySchedules.some((schedule) => schedule.dayOfWeek === day),
      );
    },
    {
      message: "Todos os dias selecionados devem ter horários configurados",
      path: ["daySchedules"],
    },
  )
  .refine(
    (data) => {
      // Validar se os horários finais são maiores que os iniciais
      return data.daySchedules.every(
        (schedule) => schedule.fromTime < schedule.toTime,
      );
    },
    {
      message:
        "O horário final deve ser maior que o horário inicial em todos os dias",
      path: ["daySchedules"],
    },
  );

interface UpsertDoctorFormProps {
  isOpen: boolean;
  doctor?: typeof doctorsTable.$inferSelect;
  onSuccess?: () => void;
}

const UpsertDoctorForm = ({
  isOpen,
  doctor,
  onSuccess,
}: UpsertDoctorFormProps) => {
  const [daySchedules, setDaySchedules] = useState<DaySchedule[]>([]);

  const form = useForm<z.infer<typeof doctorFormSchema>>({
    shouldUnregister: true,
    resolver: zodResolver(doctorFormSchema),
    defaultValues: {
      name: doctor?.name ?? "",
      specialty: doctor?.specialty ?? "",
      appointmentPrice: Number(doctor?.appointmentPrice) ?? 0,
      selectedDays: [],
      daySchedules: [],
    },
  });

  // Função para converter disponibilidade atual em formato compatível
  const convertCurrentAvailabilityToSchedules = (
    doctor: typeof doctorsTable.$inferSelect,
  ) => {
    const schedules: DaySchedule[] = [];
    const selectedDays: string[] = [];

    // Usar detailedAvailability se disponível
    if (doctor.detailedAvailability && doctor.detailedAvailability.length > 0) {
      doctor.detailedAvailability.forEach((availability) => {
        const dayStr = availability.dayOfWeek.toString();
        selectedDays.push(dayStr);
        schedules.push({
          dayOfWeek: dayStr,
          fromTime: availability.fromTime,
          toTime: availability.toTime,
        });
      });
    } else {
      // Fallback: usar campos antigos
      const fromDay = doctor.availableFromWeekDay;
      const toDay = doctor.availableToWeekDay;

      if (fromDay === toDay) {
        // Apenas um dia selecionado
        const dayStr = fromDay.toString();
        selectedDays.push(dayStr);
        schedules.push({
          dayOfWeek: dayStr,
          fromTime: doctor.availableFromTime,
          toTime: doctor.availableToTime,
        });
      } else {
        // Dois dias específicos (não range contínuo)
        const fromDayStr = fromDay.toString();
        const toDayStr = toDay.toString();

        selectedDays.push(fromDayStr, toDayStr);

        schedules.push({
          dayOfWeek: fromDayStr,
          fromTime: doctor.availableFromTime,
          toTime: doctor.availableToTime,
        });

        schedules.push({
          dayOfWeek: toDayStr,
          fromTime: doctor.availableFromTime,
          toTime: doctor.availableToTime,
        });
      }
    }

    return { selectedDays, schedules };
  };

  useEffect(() => {
    if (isOpen) {
      if (doctor) {
        const { selectedDays, schedules } =
          convertCurrentAvailabilityToSchedules(doctor);
        setDaySchedules(schedules);
        form.reset({
          name: doctor.name,
          specialty: doctor.specialty,
          appointmentPrice: Number(doctor.appointmentPrice),
          selectedDays,
          daySchedules: schedules,
        });
      } else {
        setDaySchedules([]);
        form.reset({
          name: "",
          specialty: "",
          appointmentPrice: 0,
          selectedDays: [],
          daySchedules: [],
        });
      }
    }
  }, [isOpen, form, doctor]);

  const upsertDoctorAction = useAction(upsertDoctor, {
    onSuccess: () => {
      form.reset();
      setDaySchedules([]);
      toast.success(
        doctor ? "Médico editado com sucesso" : "Médico cadastrado com sucesso",
      );
      onSuccess?.();
    },
    onError: () => {
      toast.error(
        doctor ? "Erro ao editar médico" : "Erro ao cadastrar médico",
      );
    },
  });

  // Função para adicionar/remover dias da programação
  const handleSelectedDaysChange = (selectedDays: string[]) => {
    form.setValue("selectedDays", selectedDays);

    // Adicionar novos dias com horários padrão
    const newSchedules = selectedDays.map((day) => {
      const existingSchedule = daySchedules.find((s) => s.dayOfWeek === day);
      return (
        existingSchedule || {
          dayOfWeek: day,
          fromTime: "08:00:00",
          toTime: "17:00:00",
        }
      );
    });

    setDaySchedules(newSchedules);
    form.setValue("daySchedules", newSchedules);
  };

  // Função para atualizar horário de um dia específico
  const updateDaySchedule = (
    dayOfWeek: string,
    field: "fromTime" | "toTime",
    value: string,
  ) => {
    const updatedSchedules = daySchedules.map((schedule) =>
      schedule.dayOfWeek === dayOfWeek
        ? { ...schedule, [field]: value }
        : schedule,
    );

    setDaySchedules(updatedSchedules);
    form.setValue("daySchedules", updatedSchedules);
  };

  // Função para remover um dia da programação
  const removeDaySchedule = (dayOfWeek: string) => {
    const currentDays = form.getValues("selectedDays");
    const newSelectedDays = currentDays.filter((day) => day !== dayOfWeek);
    const newSchedules = daySchedules.filter(
      (schedule) => schedule.dayOfWeek !== dayOfWeek,
    );

    form.setValue("selectedDays", newSelectedDays);
    setDaySchedules(newSchedules);
    form.setValue("daySchedules", newSchedules);
  };

  const onSubmit = (data: z.infer<typeof doctorFormSchema>) => {
    // Converter para o formato atual do banco (para compatibilidade)
    const sortedDays = data.selectedDays.map(Number).sort();
    const firstSchedule = data.daySchedules.find(
      (s) => s.dayOfWeek === sortedDays[0].toString(),
    );

    // Preparar disponibilidade detalhada
    const detailedAvailability = data.daySchedules.map((schedule) => ({
      dayOfWeek: parseInt(schedule.dayOfWeek),
      fromTime: schedule.fromTime,
      toTime: schedule.toTime,
    }));

    upsertDoctorAction.execute({
      id: doctor?.id,
      name: data.name,
      specialty: data.specialty,
      appointmentPrice: data.appointmentPrice,
      // Para manter compatibilidade com o schema atual
      availableFromWeekDay: sortedDays[0],
      availableToWeekDay: sortedDays[sortedDays.length - 1],
      availableFromTime: firstSchedule?.fromTime || "08:00:00",
      availableToTime: firstSchedule?.toTime || "17:00:00",
      // Nova coluna com disponibilidade detalhada
      detailedAvailability,
    });
  };

  const getDayName = (dayValue: string) => {
    return (
      weekDaysOptions.find((day) => day.value === dayValue)?.label || dayValue
    );
  };

  const formatTime = (time: string) => {
    return time.substring(0, 5); // Remove os segundos
  };

  return (
    <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
      <DialogHeader>
        <DialogTitle>
          {doctor ? `Editando médico - ${doctor.name}` : "Adicionar médico"}
        </DialogTitle>
        <DialogDescription>
          {doctor
            ? "Edite as informações do médico e configure sua disponibilidade"
            : "Adicione um novo médico e configure sua disponibilidade semanal"}
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Informações básicas */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Informações Básicas</h3>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="specialty"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Especialidade</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma especialidade" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {medicalSpecialties.map((specialty) => (
                        <SelectItem
                          key={specialty.value}
                          value={specialty.value}
                        >
                          {specialty.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="appointmentPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preço da consulta</FormLabel>
                  <FormControl>
                    <NumericFormat
                      thousandSeparator="."
                      decimalSeparator=","
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value.floatValue);
                      }}
                      decimalScale={2}
                      fixedDecimalScale
                      allowNegative={false}
                      allowLeadingZeros={false}
                      customInput={Input}
                      prefix="R$ "
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Separator />

          {/* Configuração de disponibilidade */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Disponibilidade Semanal</h3>

            <FormField
              control={form.control}
              name="selectedDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dias da semana disponíveis</FormLabel>
                  <FormControl>
                    <MultiSelect
                      options={weekDaysOptions}
                      onValueChange={handleSelectedDaysChange}
                      defaultValue={field.value}
                      placeholder="Selecione os dias da semana"
                      variant="default"
                      animation={0.2}
                      maxCount={3}
                      searchable={false}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Configuração de horários por dia */}
            {(form.watch("selectedDays")?.length ?? 0) > 0 && (
              <div className="space-y-4">
                <h4 className="text-md font-medium">
                  Configuração de Horários
                </h4>
                <div className="grid gap-4">
                  {daySchedules.map((schedule) => (
                    <Card key={schedule.dayOfWeek}>
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <CalendarIcon className="h-4 w-4" />
                            {getDayName(schedule.dayOfWeek)}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              removeDaySchedule(schedule.dayOfWeek)
                            }
                            className="hover:bg-destructive hover:text-destructive-foreground h-6 w-6 p-0"
                          >
                            <TrashIcon className="h-3 w-3" />
                          </Button>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-muted-foreground text-sm font-medium">
                              Horário inicial
                            </label>
                            <Select
                              value={schedule.fromTime}
                              onValueChange={(value) =>
                                updateDaySchedule(
                                  schedule.dayOfWeek,
                                  "fromTime",
                                  value,
                                )
                              }
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue>
                                  <div className="flex items-center gap-2">
                                    <ClockIcon className="h-4 w-4" />
                                    {formatTime(schedule.fromTime)}
                                  </div>
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                {timeOptions.map((group) => (
                                  <SelectGroup key={group.group}>
                                    <SelectLabel>{group.group}</SelectLabel>
                                    {group.options.map((time) => (
                                      <SelectItem key={time} value={time}>
                                        {formatTime(time)}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <label className="text-muted-foreground text-sm font-medium">
                              Horário final
                            </label>
                            <Select
                              value={schedule.toTime}
                              onValueChange={(value) =>
                                updateDaySchedule(
                                  schedule.dayOfWeek,
                                  "toTime",
                                  value,
                                )
                              }
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue>
                                  <div className="flex items-center gap-2">
                                    <ClockIcon className="h-4 w-4" />
                                    {formatTime(schedule.toTime)}
                                  </div>
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                {timeOptions.map((group) => (
                                  <SelectGroup key={group.group}>
                                    <SelectLabel>{group.group}</SelectLabel>
                                    {group.options.map((time) => (
                                      <SelectItem key={time} value={time}>
                                        {formatTime(time)}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={upsertDoctorAction.isPending}>
              {upsertDoctorAction.isPending
                ? "Salvando..."
                : doctor
                  ? "Salvar"
                  : "Adicionar"}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default UpsertDoctorForm;
