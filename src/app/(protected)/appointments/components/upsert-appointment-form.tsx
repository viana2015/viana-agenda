"use client";

import "dayjs/locale/pt-br";

import { zodResolver } from "@hookform/resolvers/zod";
import { ptBR } from "date-fns/locale";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { CalendarIcon, PlusCircleIcon } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { NumericFormat } from "react-number-format";
import { toast } from "sonner";
import z from "zod";

import { upsertAppointment } from "@/actions/upsert-appointment";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { appointmentsTable, doctorsTable, patientsTable } from "@/db/schema";

import { getAvailability } from "../../doctors/helpers/availability";
import Link from "next/link";

dayjs.extend(utc);
dayjs.locale("pt-br");

const appointmentFormSchema = z.object({
  patientId: z.string().min(1, {
    message: "Selecione um paciente",
  }),
  doctorId: z.string().min(1, {
    message: "Selecione um médico",
  }),
  appointmentPrice: z.number().min(1, {
    message: "O preço da consulta deve ser maior que 0",
  }),
  date: z
    .date({
      message: "Selecione uma data",
    })
    .optional(),
  time: z
    .string()
    .min(1, {
      message: "Selecione um horário",
    })
    .optional(),
});

interface UpsertAppointmentFormProps {
  isOpen: boolean;
  appointment?: typeof appointmentsTable.$inferSelect;
  patients: (typeof patientsTable.$inferSelect)[];
  doctors: (typeof doctorsTable.$inferSelect)[];
  onSuccess?: () => void;
}

const UpsertAppointmentForm = ({
  isOpen,
  appointment,
  patients,
  doctors,
  onSuccess,
}: UpsertAppointmentFormProps) => {
  const [existingAppointments, setExistingAppointments] = useState<
    (typeof appointmentsTable.$inferSelect)[]
  >([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);

  const form = useForm<z.infer<typeof appointmentFormSchema>>({
    shouldUnregister: true,
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      patientId: appointment?.patientId ?? "",
      doctorId: appointment?.doctorId ?? "",
      appointmentPrice: Number(appointment?.appointmentPrice) ?? 0,
      date: appointment?.date ? new Date(appointment.date) : undefined,
      time: appointment?.date ? dayjs(appointment.date).format("HH:mm") : "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        patientId: appointment?.patientId ?? "",
        doctorId: appointment?.doctorId ?? "",
        appointmentPrice: Number(appointment?.appointmentPrice) ?? 0,
        date: appointment?.date ? new Date(appointment.date) : undefined,
        time: appointment?.date ? dayjs(appointment.date).format("HH:mm") : "",
      });
    }
  }, [isOpen, form, appointment]);

  const selectedDoctorId = form.watch("doctorId");
  const selectedPatientId = form.watch("patientId");
  const selectedDate = form.watch("date");

  const selectedDoctor = doctors.find(
    (doctor) => doctor.id === selectedDoctorId,
  );

  // Buscar agendamentos existentes quando médico e data são selecionados
  useEffect(() => {
    const fetchExistingAppointments = async () => {
      if (!selectedDoctorId || !selectedDate) {
        setExistingAppointments([]);
        return;
      }

      setLoadingAppointments(true);
      try {
        const startOfDay = dayjs(selectedDate).startOf("day").toISOString();
        const endOfDay = dayjs(selectedDate).endOf("day").toISOString();

        const response = await fetch(
          `/api/appointments/check?doctorId=${selectedDoctorId}&startDate=${startOfDay}&endDate=${endOfDay}`,
        );

        if (response.ok) {
          const appointments = await response.json();
          setExistingAppointments(appointments);
        } else {
          console.error("Erro ao buscar agendamentos existentes");
          setExistingAppointments([]);
        }
      } catch (error) {
        console.error("Erro ao buscar agendamentos:", error);
        setExistingAppointments([]);
      } finally {
        setLoadingAppointments(false);
      }
    };

    fetchExistingAppointments();
  }, [selectedDoctorId, selectedDate]);

  // Atualizar preço da consulta quando médico for selecionado
  useEffect(() => {
    if (selectedDoctor && !appointment) {
      form.setValue(
        "appointmentPrice",
        Number(selectedDoctor.appointmentPrice),
      );
    }
  }, [selectedDoctor, form, appointment]);

  // Gerar horários disponíveis baseado no médico selecionado e data usando getAvailability
  const availableTimeSlots = useMemo(() => {
    if (!selectedDoctor || !selectedDate) return [];

    const timeSlots = [];
    const isToday = dayjs(selectedDate).isSame(dayjs(), "day");
    const currentTime = dayjs();

    // Usar getAvailability para obter horários convertidos do UTC
    const availability = getAvailability(selectedDoctor);
    const fromTime = availability.from;
    const toTime = availability.to;

    // Gerar slots de 30 em 30 minutos usando os horários locais
    let currentSlot = dayjs()
      .set("hour", fromTime.hour())
      .set("minute", fromTime.minute())
      .set("second", 0);
    const endTime = dayjs()
      .set("hour", toTime.hour())
      .set("minute", toTime.minute())
      .set("second", 0);

    // Obter horários já ocupados
    const occupiedTimes = existingAppointments
      .filter((apt) => apt.id !== appointment?.id) // Excluir o próprio agendamento se estiver editando
      .map((apt) => dayjs(apt.date).format("HH:mm:ss"));

    while (currentSlot.isBefore(endTime)) {
      const slotTime = currentSlot.format("HH:mm");
      const slotTimeWithSeconds = `${slotTime}:00`;

      // Verificar se o horário já está ocupado
      const isOccupied = occupiedTimes.includes(slotTimeWithSeconds);

      if (!isOccupied) {
        // Se for hoje, só mostrar horários futuros (com margem de 1 hora)
        if (isToday) {
          const slotDateTime = dayjs(selectedDate)
            .set("hour", currentSlot.hour())
            .set("minute", currentSlot.minute());
          if (slotDateTime.isAfter(currentTime.add(1, "hour"))) {
            timeSlots.push({
              value: slotTimeWithSeconds,
              label: slotTime,
            });
          }
        } else {
          timeSlots.push({
            value: slotTimeWithSeconds,
            label: slotTime,
          });
        }
      }

      currentSlot = currentSlot.add(30, "minute");
    }

    return timeSlots;
  }, [selectedDoctor, selectedDate, existingAppointments, appointment?.id]);

  // Verificar se o dia da semana está dentro da disponibilidade do médico
  const isDayAvailable = useMemo(() => {
    if (!selectedDoctor || !selectedDate) return false;

    const dayOfWeek = dayjs(selectedDate).day(); // 0 = domingo, 1 = segunda, etc.
    return (
      dayOfWeek >= selectedDoctor.availableFromWeekDay &&
      dayOfWeek <= selectedDoctor.availableToWeekDay
    );
  }, [selectedDoctor, selectedDate]);

  const upsertAppointmentAction = useAction(upsertAppointment, {
    onSuccess: () => {
      form.reset();
      toast.success(
        appointment
          ? "Agendamento editado com sucesso"
          : "Agendamento criado com sucesso",
      );
      onSuccess?.();
    },
    onError: () => {
      toast.error(
        appointment
          ? "Erro ao editar agendamento"
          : "Erro ao criar agendamento",
      );
    },
  });

  const onSubmit = (data: z.infer<typeof appointmentFormSchema>) => {
    if (!data.date || !data.time) {
      toast.error("Selecione data e horário");
      return;
    }

    if (!isDayAvailable) {
      toast.error("O médico não atende neste dia da semana");
      return;
    }

    upsertAppointmentAction.execute({
      ...data,
      id: appointment?.id,
      date: data.date,
      time: data.time,
    });
  };

  const canSelectDateTime = selectedPatientId && selectedDoctorId;

  return (
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle>
          {appointment ? `Editando agendamento` : "Novo agendamento"}
        </DialogTitle>
        <DialogDescription>
          {appointment
            ? "Edite as informações do agendamento"
            : "Crie um novo agendamento para sua clínica"}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-4"
        >
          <div className="flex flex-col gap-2 md:flex-row">
            <FormField
              control={form.control}
              name="patientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Paciente</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um paciente" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name}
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
              name="doctorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Médico</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um médico" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.id}>
                          {doctor.name} - {doctor.specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="appointmentPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor da consulta</FormLabel>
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
                    disabled={!selectedDoctorId}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      data-empty={!field.value}
                      className="data-[empty=true]:text-muted-foreground w-[280px] justify-start text-left font-normal"
                      disabled={!canSelectDateTime}
                    >
                      <CalendarIcon />
                      {field.value ? (
                        dayjs(field.value).format("DD/MM/YYYY")
                      ) : (
                        <span>Selecione uma data</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => {
                        // Não permitir datas passadas (exceto hoje)
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        if (date < today || date < new Date("1900-01-01")) {
                          return true;
                        }

                        // Se um médico está selecionado, verificar se ele atende neste dia da semana
                        if (selectedDoctor) {
                          const dayOfWeek = dayjs(date).day(); // 0 = domingo, 1 = segunda, etc.
                          return !(
                            dayOfWeek >= selectedDoctor.availableFromWeekDay &&
                            dayOfWeek <= selectedDoctor.availableToWeekDay
                          );
                        }

                        return false;
                      }}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
                {selectedDate && !isDayAvailable && (
                  <p className="text-destructive text-sm">
                    O médico não atende neste dia da semana
                  </p>
                )}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Horário</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={
                    !canSelectDateTime ||
                    !selectedDate ||
                    !isDayAvailable ||
                    loadingAppointments
                  }
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um horário" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {loadingAppointments ? (
                      <SelectItem value="loading" disabled>
                        Carregando horários...
                      </SelectItem>
                    ) : availableTimeSlots.length > 0 ? (
                      availableTimeSlots.map((slot) => (
                        <SelectItem key={slot.value} value={slot.value}>
                          {slot.label}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="teste" disabled>
                        {!selectedDate
                          ? "Selecione uma data primeiro"
                          : !isDayAvailable
                            ? "Médico não atende neste dia"
                            : "Nenhum horário disponível"}
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter>
            <Button type="submit" disabled={upsertAppointmentAction.isPending}>
              {upsertAppointmentAction.isPending
                ? "Salvando..."
                : appointment
                  ? "Salvar"
                  : "Adicionar"}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default UpsertAppointmentForm;
