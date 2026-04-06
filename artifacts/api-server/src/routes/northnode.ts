import { Router, type IRouter } from "express";
import { CalculateNorthNodeBody, CalculateNorthNodeResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
];

function dateToJulianDate(year: number, month: number, day: number, hour: number, minute: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  let jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  const fracDay = (hour - 12) / 24 + minute / 1440;
  return jdn + fracDay;
}

function longitudeToSign(longitude: number): { sign: string; degree: number; formatted: string } {
  const normalized = ((longitude % 360) + 360) % 360;
  const signIndex = Math.floor(normalized / 30);
  const degree = normalized % 30;
  const wholeDeg = Math.floor(degree);
  const minutes = Math.round((degree - wholeDeg) * 60);

  return {
    sign: ZODIAC_SIGNS[signIndex],
    degree,
    formatted: `${wholeDeg}° ${minutes.toString().padStart(2, "0")}'`,
  };
}

function calculateNorthNodeFallback(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  nodeType: "mean" | "true"
): { longitude: number; calculationMethod: "fallback" } {
  const jd = dateToJulianDate(year, month, day, hour, minute);
  const T = (jd - 2451545.0) / 36525;

  let lambda = 259.183275 - 19.3418142 * T - 0.0000106 * T * T;
  lambda = ((lambda % 360) + 360) % 360;

  if (nodeType === "true") {
    const correction = 1.5 * Math.sin(T);
    lambda = ((lambda + correction) % 360 + 360) % 360;
  }

  return { longitude: lambda, calculationMethod: "fallback" };
}

router.post("/northnode/calculate", (req, res) => {
  const parseResult = CalculateNorthNodeBody.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({
      error: "validation_error",
      message: parseResult.error.message,
    });
    return;
  }

  const { name, birthDate, birthTime, nodeType } = parseResult.data;

  const [yearStr, monthStr, dayStr] = birthDate.split("-");
  const [hourStr, minuteStr] = birthTime.split(":");

  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);

  const { longitude: northLon, calculationMethod } = calculateNorthNodeFallback(
    year, month, day, hour, minute, nodeType
  );

  const southLon = (northLon + 180) % 360;

  const north = longitudeToSign(northLon);
  const south = longitudeToSign(southLon);

  const result = CalculateNorthNodeResponse.parse({
    name,
    northNodeSign: north.sign,
    northNodeDegree: north.degree,
    northNodeLongitude: northLon,
    northNodeFormatted: north.formatted,
    southNodeSign: south.sign,
    southNodeDegree: south.degree,
    southNodeLongitude: southLon,
    southNodeFormatted: south.formatted,
    nodeType,
    calculationMethod,
  });

  res.json(result);
});

export default router;
