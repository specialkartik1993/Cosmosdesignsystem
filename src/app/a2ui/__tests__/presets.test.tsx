import * as React from "react";
import { describe, it, expect } from "vitest";
import { render, waitFor, screen } from "@testing-library/react";
import { PRESETS } from "../presets";
import { validateA2uiMessages } from "../validate";
import { CosmosSurfaces, useA2ui } from "../useA2ui";

function Host({ messages }: { messages: unknown[] }) {
  const { feed, surfaces } = useA2ui();
  React.useEffect(() => { feed(messages); }, []); // eslint-disable-line
  return <CosmosSurfaces surfaces={surfaces} />;
}

describe("playground presets", () => {
  for (const [name, messages] of Object.entries(PRESETS)) {
    it(`${name}: validates with no issues`, () => {
      expect(validateA2uiMessages(messages).issues).toEqual([]);
    });
    it(`${name}: renders`, async () => {
      const { container } = render(<Host messages={messages} />);
      await waitFor(() => expect(container.querySelector("[class]")).toBeTruthy());
      await waitFor(() => expect(screen.getAllByRole("heading").length + container.querySelectorAll("button").length).toBeGreaterThan(0));
    });
  }
});
