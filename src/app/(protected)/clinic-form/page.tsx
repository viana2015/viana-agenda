import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import ClinicForm from "./components/cilinic-form";

const ClinicFormPage = () => {
  return (
    <div className="flex h-screen items-center justify-center">
      <Dialog open={true}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Criar Clínica</DialogTitle>
            <DialogDescription>
              Crie uma clínica para começar a usar o sistema.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <ClinicForm />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClinicFormPage;
