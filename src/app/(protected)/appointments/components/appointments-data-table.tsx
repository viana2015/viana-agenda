"use client";

import { DataTable } from "@/components/ui/data-table";
import { appointmentsTable, doctorsTable, patientsTable } from "@/db/schema";

import { appointmentTableColumns } from "./table-columns";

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

interface AppointmentsDataTableProps {
  appointments: AppointmentWithRelations[];
  patients: (typeof patientsTable.$inferSelect)[];
  doctors: (typeof doctorsTable.$inferSelect)[];
}

const AppointmentsDataTable = ({
  appointments,
  patients,
  doctors,
}: AppointmentsDataTableProps) => {
  // Criar as colunas com os dados necessários
  const columns = appointmentTableColumns.map((column) => {
    if (column.id === "actions") {
      return {
        ...column,
        cell: ({ row }: any) => {
          const appointment = row.original;
          // Importar dinamicamente para evitar problemas de SSR
          const AppointmentTableActions = require("./table-actions").default;
          return (
            <AppointmentTableActions
              appointment={appointment}
              patients={patients}
              doctors={doctors}
            />
          );
        },
      };
    }
    return column;
  });

  return <DataTable columns={columns} data={appointments} />;
};

export default AppointmentsDataTable;
