import { Card, CardContent } from "@/components/ui/card";

type PaymentSummaryCardProps = {
  label: string;
  value: string | number;
  icon: string;
};

export function PaymentSummaryCard({
  label,
  value,
  icon,
}: PaymentSummaryCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-lg">{icon}</p>
        <p className="mt-1 text-xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
