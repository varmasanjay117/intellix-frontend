import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { CategoryChart } from "@/components/dashboard/category-chart";
import { PageHeader } from "@/components/shared/PageHeader";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserGroup02Icon,
  ShoppingCart,
  Package,
  Add,
  TrendingUp,
} from "@hugeicons/core-free-icons";

const statsCards = [
  {
    label: "Total customers",
    value: "567,899",
    trend: "+2.5%",
    up: true,
    iconBg: "bg-primary-100",
    iconColor: "text-primary-700",
    icon: <HugeiconsIcon icon={UserGroup02Icon} size={18} />,
  },
  {
    label: "Total revenue",
    value: "$3,465 M",
    trend: "+0.5%",
    up: true,
    iconBg: "bg-success-100",
    iconColor: "text-success-700",
    icon: <HugeiconsIcon icon={TrendingUp} size={18} />,
  },
  {
    label: "Total orders",
    value: "1,136 M",
    trend: "-0.2%",
    up: false,
    iconBg: "bg-warning-100",
    iconColor: "text-warning-700",
    icon: <HugeiconsIcon icon={ShoppingCart} size={18} />,
  },
  {
    label: "Total returns",
    value: "1,789",
    trend: "+0.12%",
    up: true,
    iconBg: "bg-secondary-100",
    iconColor: "text-secondary-700",
    icon: <HugeiconsIcon icon={Package} size={18} />,
  },
];

const countriesData = [
  { name: "Poland", pct: 19, barClass: "bg-primary-500" },
  { name: "Austria", pct: 15, barClass: "bg-warning-500" },
  { name: "Spain", pct: 13, barClass: "bg-success-500" },
  { name: "Romania", pct: 12, barClass: "bg-secondary-500" },
  { name: "France", pct: 11, barClass: "bg-danger-500" },
  { name: "Italy", pct: 11, barClass: "bg-primary-400" },
  { name: "Germany", pct: 10, barClass: "bg-warning-400" },
  { name: "Ukraine", pct: 9, barClass: "bg-success-400" },
];

function EuropeMapDecoration() {
  return (
    <svg
      viewBox="0 0 200 160"
      className="absolute bottom-0 right-0 h-32 w-44 opacity-[0.04]"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M100 20 L120 15 L140 25 L155 20 L165 35 L160 50 L170 60 L165 75 L150 80 L145 95 L130 100 L125 115 L110 120 L100 110 L85 115 L75 105 L60 100 L50 85 L55 70 L45 60 L50 45 L65 40 L70 25 Z" />
      <path d="M55 50 L45 55 L40 70 L50 75 L60 65 L65 50 Z" />
      <path d="M145 30 L155 35 L158 50 L148 55 L140 42 Z" />
      <path d="M75 100 L70 115 L80 120 L90 110 L82 102 Z" />
    </svg>
  );
}

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="Welcome back. Here's what's happening."
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {statsCards.map((card) => (
          <Card key={card.label} className="relative overflow-hidden">
            <CardContent className="p-5">
              <div className={`mb-3 flex h-9 w-9 items-center justify-center ${card.iconBg} ${card.iconColor}`}>
                {card.icon}
              </div>
              <p className="mb-1 text-xs text-muted-foreground">{card.label}</p>
              <p className="text-xl font-semibold text-foreground tabular-nums">{card.value}</p>
              <Badge variant={card.up ? "success" : "danger"} className="mt-2 text-[11px]">
                {card.up ? "+" : ""}{card.trend}
              </Badge>
            </CardContent>
          </Card>
        ))}

        <Card className="flex cursor-pointer flex-col items-center justify-center border-dashed border-border bg-transparent shadow-none hover:bg-accent/50 transition-colors">
          <CardContent className="flex flex-col items-center gap-2 p-5">
            <div className="flex h-9 w-9 items-center justify-center bg-muted text-muted-foreground">
              <HugeiconsIcon icon={Add} size={17} />
            </div>
            <p className="text-xs font-medium text-muted-foreground">Add data</p>
          </CardContent>
        </Card>
      </div>

      {/* Bar chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-semibold">Product sales</CardTitle>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="inline-block h-2 w-2 bg-primary-600" />
              Gross margin
            </span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="inline-block h-2 w-2 bg-warning-500" />
              Revenue
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <SalesChart />
        </CardContent>
      </Card>

      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Sales by product category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryChart />
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Sales by countries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2.5">
              {countriesData.map((c) => (
                <div key={c.name} className="flex items-center gap-3">
                  <span className={`inline-block h-2 w-2 shrink-0 ${c.barClass}`} />
                  <span className="flex-1 text-sm text-muted-foreground">{c.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-20 overflow-hidden bg-muted">
                      <div
                        className={`h-full ${c.barClass}`}
                        style={{ width: `${(c.pct / 19) * 100}%` }}
                      />
                    </div>
                    <span className="w-7 text-right text-xs font-semibold text-foreground tabular-nums">
                      {c.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <EuropeMapDecoration />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
