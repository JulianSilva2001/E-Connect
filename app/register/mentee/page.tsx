import { MenteeRegisterForm } from "@/components/register-mentee-form";
import { getAllowedMenteeBatches } from "@/lib/registration-batches";

export default async function MenteeRegisterPage() {
    const availableBatches = await getAllowedMenteeBatches();

    return <MenteeRegisterForm availableBatches={availableBatches} />;
}