"use client";
import { Banknote, CalendarIcon, ClockIcon, TrashIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { useState } from "react";
import { toast } from "sonner";

import { deleteDoctor } from "@/actions/delete-doctor";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { doctorsTable } from "@/db/schema";
import { formatCurrency } from "@/helpers/currency";

import { getDetailedAvailability } from "../helpers/availability";
import UpsertDoctorForm from "./upsert-doctor-form";

interface DoctorCardProps {
  doctor: typeof doctorsTable.$inferSelect;
}

const DoctorCard = ({ doctor }: DoctorCardProps) => {
  const router = useRouter();
  const { canDelete } = usePermissions();
  const [isUpsertDoctorDialogOpen, setIsUpsertDoctorDialogOpen] =
    useState(false);

  const deleteDoctorAction = useAction(deleteDoctor, {
    onSuccess: () => {
      toast.success("Médico deletado com sucesso");
      router.refresh();
    },
    onError: () => {
      toast.error("Erro ao deletar médico");
    },
  });

  const handleDeleteDoctor = () => {
    if (!doctor?.id) return;
    deleteDoctorAction.execute({
      id: doctor.id,
    });
  };
  const doctorInitials = doctor.name
    .split(" ")
    .map((name) => name[0])
    .join("");

  const availability = getDetailedAvailability(doctor);

  // Nomes dos dias da semana
  const dayNames = [
    "Domingo",
    "Segunda",
    "Terça",
    "Quarta",
    "Quinta",
    "Sexta",
    "Sábado",
  ];

  // Ordenar disponibilidade por dia da semana
  const sortedAvailability = availability.sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek,
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Avatar className="h-10 w-10">
            <AvatarFallback>{doctorInitials}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-sm font-medium">{doctor.name} </h3>
            <p className="text-muted-foreground text-sm">{doctor.specialty}</p>
          </div>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="flex flex-col gap-3">
        {/* Disponibilidade por dia */}
        <div className="space-y-2">
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
            Disponibilidade
          </p>
          <div className="flex flex-wrap gap-1.5">
            {sortedAvailability.map((schedule) => (
              <Badge
                key={schedule.dayOfWeek}
                variant="outline"
                className="flex items-center gap-1 px-2 py-1 text-xs"
              >
                <CalendarIcon className="h-3 w-3 text-blue-500" />
                <span className="font-medium">
                  {dayNames[schedule.dayOfWeek].substring(0, 3)}
                </span>
                <span className="text-muted-foreground">•</span>
                <ClockIcon className="h-3 w-3 text-green-600" />
                <span>
                  {schedule.fromTime.substring(0, 5)}-
                  {schedule.toTime.substring(0, 5)}
                </span>
              </Badge>
            ))}
          </div>
        </div>

        {/* Preço */}
        <div className="border-t pt-2">
          <p className="text-muted-foreground mb-2 text-xs font-medium uppercase tracking-wide">
            Valor da consulta
          </p>
          <Badge variant="outline" className="w-fit">
            <Banknote className="mr-1 h-4 w-4" />
            {formatCurrency(Number(doctor.appointmentPrice))}
          </Badge>
        </div>
      </CardContent>
      <Separator />
      <CardFooter className="flex flex-col gap-2">
        <Dialog
          open={isUpsertDoctorDialogOpen}
          onOpenChange={setIsUpsertDoctorDialogOpen}
        >
          <DialogTrigger asChild>
            <Button className="w-full">Ver detalhes</Button>
          </DialogTrigger>
          <UpsertDoctorForm
            doctor={doctor}
            onSuccess={() => setIsUpsertDoctorDialogOpen(false)}
            isOpen={isUpsertDoctorDialogOpen}
          />
        </Dialog>
        {canDelete() ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant={"destructive"} className="w-full">
                <TrashIcon className="mr-1" />
                Excluir
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Tem certeza que deseja deletar o médico?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser revertida. Isso irá deletar o médico
                  permanentemente e seus agendamentos.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteDoctor}>
                  Deletar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <Button variant="outline" disabled className="w-full opacity-50">
            <TrashIcon className="mr-1 h-4 w-4" />
            Excluir (Apenas admins)
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default DoctorCard;
