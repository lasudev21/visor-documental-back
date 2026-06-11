import "dotenv/config";

// type MoraCalcMode = "persisted" | "date-based";

// const parseMoraCalcMode = (value: string | undefined): MoraCalcMode => {
//   const normalized = (value ?? "persisted").trim().toLowerCase();

//   if (normalized === "date-based" || normalized === "date" || normalized === "fecha") {
//     return "date-based";
//   }

//   return "persisted";
// };

export const env = {
  port: Number(process.env.PORT ?? 3009),
  // moraCalcMode: parseMoraCalcMode(process.env.MORA_CALC_MODE),
  // appUrl: process.env.RENDER_EXTERNAL_URL ?? process.env.APP_URL ?? null,
};
