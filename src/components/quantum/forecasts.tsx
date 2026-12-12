const industries: { name: string; hope: string; catch: string }[] = [
  {
    name: "Medicine and materials",
    hope: "These switches are suited to copying a tiny piece of nature, such as a molecule. People hope that could help design a drug, a battery, or a fertilizer.",
    catch: "The machines that could do this for real molecules are still being built. Most of that work is still done on ordinary computers.",
  },
  {
    name: "Routes, schedules, and money",
    hope: "Some jobs are “pick a good plan from a huge pile,” like a delivery route or a basket of investments. A few quantum step-lists are aimed at that kind of choice.",
    catch: "Ordinary computers are already very good at these plans. A quantum machine has not been shown to beat them on a real fleet or a real bank.",
  },
  {
    name: "Locks and private messages",
    hope: "The world can switch to new locks that a quantum computer is not known to break. Standards bodies have already published some.",
    catch: "A large enough quantum computer could open many of the locks used on today’s internet, including old saved messages. That machine does not exist yet. The race is to change the locks first.",
  },
  {
    name: "Learning itself",
    hope: "A quantum step inside a learning method might spot a pattern that is awkward for an ordinary computer.",
    catch: "For many jobs, ordinary AI is already the faster tool. Quantum AI has not replaced it, and it may never replace most of it.",
  },
];

const helps = [
  "Better materials, medicines, or fertilizers, if the science works out.",
  "New locks that stay shut, if the world switches in time.",
  "A clearer look at nature. That was the original reason to build these machines.",
];

const hurts = [
  "Private messages unlocked, if the world waits too long to change its codes.",
  "The first working machines would sit with a few companies and countries, not with everyone at once.",
  "Hype can pull money and students toward a promise that is still unproven.",
  "A tool that is good at planning can also be used for surveillance or weapons.",
];

export function Forecasts() {
  return (
    <section className="method" id="forecasts" aria-labelledby="forecasts-title">
      <p className="kicker">Forecasts</p>
      <h2 id="forecasts-title">What might change, and what might not</h2>
      <p className="lede">
        No one can honestly name the year. These are the hopes and the worries people in the field argue about. This page does not invent a date or a dollar figure.
      </p>
      <div className="algos">
        {industries.map((item) => (
          <article key={item.name}>
            <h3>{item.name}</h3>
            <p className="algo-job">The hope</p>
            <p>{item.hope}</p>
            <p className="algo-catch">The catch. {item.catch}</p>
          </article>
        ))}
      </div>
      <div className="course-cols">
        <div>
          <h3>Could help society</h3>
          <ul className="forecast-list">
            {helps.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Could hurt society</h3>
          <ul className="forecast-list">
            {hurts.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
