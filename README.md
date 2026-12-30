# Povtor

Povtor is a mobile-first strength training journal. Log a set once when both sides match, or record each side separately when they differ. For example, 10 dumbbell rows with your left arm and 8 with your right still count as one set. With a 20 kg dumbbell, that adds up to 360 kg of training volume.

## Try the demo

Download or clone this repository. Open [index.html](index.html) in your browser and select the white demo button, or open the [workout journal](Повтор.html) directly. The interface is in Russian. Both pages work offline without a server or any dependencies.

The mobile app has four tabs.

- **Feed** — Browse sample posts and save exercise lists as workout templates.
- **Workout** — Resume a draft, log weights, reps and timed holds, and add notes.
- **Exercises** — Search 160 exercises across 10 disciplines by name, equipment or muscle group. Create your own variations.
- **Profile** — Review daily metrics, personal records and workout history.

## Data and privacy

The demo starts with sample workouts. It saves your entries and preferences in browser storage when available. Posts and comments stay on your device. There is no account or cross-device sync.

Use the same browser and file path to keep accessing your entries. Clearing browser data can erase them.

**Resetting the demo deletes your own entries as well as the samples.**

## Development

Run the following commands from the repository root with Node.js installed.

### Run the tests

```sh
node test.cjs
```

The tests cover workout logging, left and right results, energy estimates, exercise IDs, discipline filters and navigation.

### Build the landing page

After editing the [HTML template](landing/page.html), [styles](landing/style.css) or [scripts](landing/site.js), rebuild `index.html`.

```sh
node landing/build.cjs
```

To bundle the landing page and journal into one standalone HTML file, run the portable build.

```sh
node landing/build.cjs --portable > Povtor-portable.html
```

### Update the exercise catalog

The [exercise data directory](Данные) contains JSON, CSV and SQLite versions of the catalog. These files contain exercise definitions only. The [journal](Повтор.html) embeds its own copy.

After editing the [JSON catalog](Данные/exercises.json), update the embedded journal data to match, then regenerate the landing page catalog, rebuild the page and run the tests.

```sh
node landing/catalog.cjs
node landing/build.cjs
node test.cjs
```

## Credits

Onest is distributed under the [SIL Open Font License](landing/Onest-LICENSE.txt). The Lucide and Feather icon license notices appear at the end of the [journal source](Повтор.html).
