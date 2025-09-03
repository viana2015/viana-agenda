"use client";

import { EditIcon, MoreHorizontal, TrashIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { deleteAppointment } from "@/actions/delete-appointment";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { usePermissions } from "@/hooks/use-permissions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { appointmentsTable, doctorsTable, patientsTable } from "@/db/schema";

import UpsertAppointmentForm from "./upsert-appointment-form";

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

interface AppointmentTableActionsProps {
  appointment: AppointmentWithRelations;
  patients: (typeof patientsTable.$inferSelect)[];
  doctors: (typeof doctorsTable.$inferSelect)[];
}

const AppointmentTableActions = ({
  appointment,
  patients,
  doctors,
}: AppointmentTableActionsProps) => {
  const router = useRouter();
  const { canDelete } = usePermissions();
  const [isUpsertAppointmentDialogOpen, setIsUpsertAppointmentDialogOpen] =
    useState(false);

  const deleteAppointmentAction = useAction(deleteAppointment, {
    onSuccess: () => {
      toast.success("Agendamento deletado com sucesso");
      router.refresh();
    },
    onError: () => {
      toast.error("Erro ao deletar agendamento");
    },
  });

  const handleDeleteAppointment = () => {
    if (!appointment?.id) return;
    deleteAppointmentAction.execute({
      id: appointment.id,
    });
  };

  return (
    <Dialog
      open={isUpsertAppointmentDialogOpen}
      onOpenChange={setIsUpsertAppointmentDialogOpen}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>{appointment.patient.name}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setIsUpsertAppointmentDialogOpen(true)}
          >
            <EditIcon className="mr-2 h-4 w-4 text-blue-500" />
            Editar
          </DropdownMenuItem>
          {canDelete() ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <TrashIcon className="mr-2 h-4 w-4 text-red-500" />
                  Excluir
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Isso deletará
                    permanentemente o agendamento do paciente{" "}
                    {appointment.patient.name} e todos os seus dados.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteAppointment}>
                    Deletar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <DropdownMenuItem disabled className="opacity-50">
              <TrashIcon className="mr-2 h-4 w-4 text-gray-400" />
              Excluir (Apenas admins)
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <UpsertAppointmentForm
        appointment={appointment}
        patients={patients}
        doctors={doctors}
        isOpen={isUpsertAppointmentDialogOpen}
        onSuccess={() => setIsUpsertAppointmentDialogOpen(false)}
      />
    </Dialog>
  );
};

export default AppointmentTableActions;
