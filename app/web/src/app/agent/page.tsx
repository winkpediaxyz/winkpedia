import { AgentConsole } from "@/components/AgentConsole";
import { InkWord } from "@/components/InkWord";

export default function AgentPage() {
  return (
    <>
            <header className="masthead">
        <p className="kicker">ask</p>
        <h1>
          ask the builder <InkWord>record</InkWord>
        </h1>
        <p className="lede">
          ask one question. start with what hookit is. the brain reads the catalog, the cited notes, the
          hookit launches api, and the public rpc, then writes an answer with sources. if a source cannot confirm a claim,
          the answer says so.
        </p>
      </header>
      <section className="section">
        <AgentConsole />
      </section>
    </>
  );
}
