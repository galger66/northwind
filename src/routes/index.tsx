import { createFileRoute } from "@tanstack/react-router";
import { QuantumPage } from "@/components/quantum/page";

export const Route = createFileRoute("/")({ component: QuantumPage });
