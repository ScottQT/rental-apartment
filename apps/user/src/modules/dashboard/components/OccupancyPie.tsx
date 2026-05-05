"use client";

import React from "react";

type Props = {
  occupied: number;
  available: number;
};

export function OccupancyPie({ occupied, available }: Props) {
  const recharts = require("recharts") as unknown as {
    ResponsiveContainer: React.ComponentType<{ width: string | number; height: string | number; children: React.ReactNode }>;
    PieChart: React.ComponentType<{ children: React.ReactNode }>;
    Pie: React.ComponentType<Record<string, unknown>>;
    Tooltip: React.ComponentType<Record<string, unknown>>;
  };

  const { ResponsiveContainer, PieChart, Pie, Tooltip } = recharts;

  return (
    <div className="h-52 md:h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={[
              { name: "Occupied", value: occupied, fill: "var(--chart-occupied)" },
              { name: "Available", value: available, fill: "var(--chart-available)" },
            ]}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={85}
          />
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
