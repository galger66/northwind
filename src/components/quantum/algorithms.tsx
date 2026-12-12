const algorithms: { name: string; job: string; body: string; catch: string }[] = [
  {
    name: "A quantum neural net",
    job: "A tiny learner with knobs on the switches.",
    body: "You show it examples, the same way you train ordinary AI. The quantum switches try an answer. A normal computer turns the knobs until those answers land on the right group more often.",
    catch: "The knobs are few, and today’s switches are noisy. A normal computer often learns the same examples faster.",
  },
  {
    name: "Quantum kernels",
    job: "Let the switches compare the examples.",
    body: "Each example is turned into a mix. A normal computer then asks how alike those mixes are, and draws the line between the groups. The learning still happens on the normal computer.",
    catch: "Getting a clear likeness takes many looks. For a lot of everyday data, a normal comparison is enough.",
  },
  {
    name: "QAOA",
    job: "Hunt for a good choice in a huge pile.",
    body: "Some jobs are not “learn a pattern.” They are “pick the best of a huge number of plans,” like a route or a schedule. QAOA tries a short quantum step, looks, and lets a normal computer adjust the step and try again.",
    catch: "The name says approximate. It looks for a good plan, not a promise of the best one.",
  },
  {
    name: "VQE",
    job: "Find the calmest setup of a tiny quantum system.",
    body: "The switches try a shape. A normal computer reads how restless that shape is and turns the knobs toward a calmer one. Chemists use this for molecules. Quantum AI borrowed the same knob-turning idea for learning.",
    catch: "It is a pair: quantum switches plus a normal computer. The quantum part is still small.",
  },
  {
    name: "HHL",
    job: "Solve a special pile of equations.",
    body: "A lot of learning is secretly “solve these equations.” HHL is a recipe that can do that for certain piles much faster than a normal computer, if the pile has the right shape.",
    catch: "The speedup is for special piles only. Reading the whole answer back out can spend the time you saved. It is not a button that makes every AI faster.",
  },
  {
    name: "Grover’s search",
    job: "Check an unsorted pile with fewer looks.",
    body: "A normal search may have to check every item. Grover’s steps use the mix so the wanted item becomes more likely, then you look. Some learning methods use a search like this as one step inside a bigger job.",
    catch: "It is quicker by a square root, not by magic. A pile of a million items needs about a thousand quantum checks, not one.",
  },
];

export function Algorithms() {
  return (
    <section className="method" id="algorithms" aria-labelledby="algorithms-title">
      <p className="kicker">Algorithms</p>
      <h2 id="algorithms-title">The step-lists behind Quantum AI</h2>
      <p className="lede">
        An algorithm is just the list of steps. These are the ones people mean when they talk about Quantum AI. Most of them still need a normal computer beside the quantum switches. Shor’s algorithm, the famous one for secret codes, is a quantum step-list too, but it is not a way of learning.
      </p>
      <div className="algos">
        {algorithms.map((item) => (
          <article key={item.name}>
            <h3>{item.name}</h3>
            <p className="algo-job">{item.job}</p>
            <p>{item.body}</p>
            <p className="algo-catch">The catch. {item.catch}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
