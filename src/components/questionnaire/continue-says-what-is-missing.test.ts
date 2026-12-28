import test from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import QuestionCard from "./QuestionCard";

// This repo keeps JSX as-is for Next, so under tsx the component needs React in scope.
(globalThis as { React?: unknown }).React = React;

test("a greyed Continue shows what is missing without a press", () => {
  const html = renderToStaticMarkup(
    createElement(QuestionCard as never, {
      stepKey: "state",
      direction: 1,
      whyWeAsk: "We ask this to pick the right law.",
      onNext: () => {},
      onPrev: () => {},
      isFirst: false,
      isLast: false,
      nextDisabled: true,
      disabledMessage: "Please choose your state to continue.",
    }, null)
  );
  assert.ok(html.includes("Please choose your state to continue."), "message not in markup");
});
