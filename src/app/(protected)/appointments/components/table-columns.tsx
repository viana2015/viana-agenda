"use client";

import { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";

import { appointmentsTable } from "@/db/schema";

type AppointmentWithRelations = typeof appointmentsTable.$inferSelect & {
  patient: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
  };
  doctor: {
    id: string;
    name: string;
    specialty: string;
  };
};

export const appointmentTableColumns: ColumnDef<AppointmentWithRelations>[] = [
  {
    id: "patient",
    accessorFn: (row) => row.patient.name,
    header: "Paciente",
  },
  {
    id: "doctor",
    accessorFn: (row) => `${row.doctor.name} - ${row.doctor.specialty}`,
    header: "Médico",
  },
  {
    id: "date",
    accessorKey: "date",
    header: "Data",
    cell: ({ row }) => {
      const appointment = row.original;
      return dayjs(appointment.date).format("DD/MM/YYYY");
    },
  },
  {
    id: "time",
    accessorKey: "date",
    header: "Horário",
    cell: ({ row }) => {
      const appointment = row.original;
      return dayjs(appointment.date).format("HH:mm");
    },
  },
  {
    id: "appointmentPrice",
    accessorKey: "appointmentPrice",
    header: "Valor",
    cell: ({ row }) => {
      const appointment = row.original;
      const price = Number(appointment.appointmentPrice);
      return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(price);
    },
  },
  {
    id: "actions",
    header: "Ações",
    cell: () => {
      // Esta célula será substituída no componente AppointmentsDataTable
      return null;
    },
  },
];
