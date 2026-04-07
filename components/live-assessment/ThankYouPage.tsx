"use client";

import Lottie from "lottie-react";

// Inline success animation data (checkmark + confetti burst)
// Self-contained so no external file needed
const successAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 60,
  w: 200,
  h: 200,
  nm: "success",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "circle",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [100, 100, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { i: { x: [0.5], y: [1.4] }, o: { x: [0.5], y: [0] }, t: 0, s: [0, 0, 100] },
            { t: 20, s: [100, 100, 100] },
          ],
        },
      },
      ip: 0,
      op: 60,
      st: 0,
      shapes: [
        {
          ty: "gr",
          it: [
            {
              ty: "el",
              p: { a: 0, k: [0, 0] },
              s: { a: 0, k: [120, 120] },
            },
            {
              ty: "fl",
              c: { a: 0, k: [0.13, 0.77, 0.37, 1] },
              o: { a: 0, k: 100 },
            },
          ],
        },
        {
          ty: "gr",
          it: [
            {
              ty: "sh",
              ks: {
                a: 0,
                k: {
                  i: [[0, 0], [0, 0], [0, 0]],
                  o: [[0, 0], [0, 0], [0, 0]],
                  v: [[-25, 0], [-8, 18], [28, -18]],
                  c: false,
                },
              },
            },
            {
              ty: "st",
              c: { a: 0, k: [1, 1, 1, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 8 },
              lc: 2,
              lj: 2,
            },
            {
              ty: "tm",
              s: { a: 0, k: 0 },
              e: {
                a: 1,
                k: [
                  { i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] }, t: 15, s: [0] },
                  { t: 35, s: [100] },
                ],
              },
              o: { a: 0, k: 0 },
            },
          ],
        },
      ],
    },
  ],
};

interface Props {
  name?: string;
}

export function ThankYouPage({ name }: Props) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="w-48">
        <Lottie animationData={successAnimation} loop={false} />
      </div>

      <h1 className="mt-2 text-2xl font-bold text-foreground">
        Thank you{name ? `, ${name}` : ""}!
      </h1>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground">
        Your responses have been submitted. We appreciate you taking the time to
        participate.
      </p>
    </div>
  );
}
