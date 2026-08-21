import { useEffect } from "react";
import { useGameStore } from "@/lib/game/store";
import { Emblem } from "./chrome";
import { ActionScreen } from "./screens/ActionScreen";
import { BriefingScreen } from "./screens/BriefingScreen";
import { CharacterScreen } from "./screens/CharacterScreen";
import { FamilyScreen } from "./screens/FamilyScreen";
import { FinaleScreen } from "./screens/FinaleScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { HubScreen } from "./screens/HubScreen";
import { InterludeScreen } from "./screens/InterludeScreen";
import { JournalScreen } from "./screens/JournalScreen";
import { RulesScreen } from "./screens/RulesScreen";
import { SecretsScreen } from "./screens/SecretsScreen";
import { TableScreen } from "./screens/TableScreen";
import { VoteScreen } from "./screens/VoteScreen";

function Splash() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas text-gold">
      <Emblem size={72} />
      <span className="sr-only">Le Cercle Morelli</span>
    </main>
  );
}

export function GameApp() {
  const hydrated = useGameStore((s) => s._hydrated);
  const screen = useGameStore((s) => s.screen);

  useEffect(() => {
    const result = useGameStore.persist.rehydrate();
    void Promise.resolve(result).finally(() => {
      useGameStore.setState({ _hydrated: true });
    });
  }, []);

  if (!hydrated) return <Splash />;

  switch (screen) {
    case "home":
      return <HomeScreen />;
    case "rules":
      return <RulesScreen />;
    case "character":
      return <CharacterScreen />;
    case "briefing":
      return <BriefingScreen />;
    case "hub":
      return <HubScreen />;
    case "secrets":
      return <SecretsScreen />;
    case "table":
      return <TableScreen />;
    case "actions":
      return <ActionScreen />;
    case "vote":
      return <VoteScreen />;
    case "journal":
      return <JournalScreen />;
    case "family":
      return <FamilyScreen />;
    case "interlude":
      return <InterludeScreen />;
    case "finale":
      return <FinaleScreen />;
    default:
      return <HomeScreen />;
  }
}
