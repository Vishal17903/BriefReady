# BriefReady

**Don't build a guess.** BriefReady turns a vague project request into an editable draft brief.

**Live demo:** https://YOUR-USERNAME.github.io/briefready/

## Features
- Separates points into Confirmed, Unclear and Missing
- Shows the original request with supporting quotes highlighted
- Suggests A/B questions for the client and records their answers
- Editable brief and deliverables checklist
- Copy buttons for the questions and the brief
- Progress bar showing settled points

## How to use
1. Paste a client's request, or click **Try a sample**.
2. Click **Make draft brief**.
3. Review and edit each point.
4. Send the questions to the client and record the answers.
5. Copy the finished brief.

## Tech stack
HTML, CSS and JavaScript with rule-based text matching. No server or database.

## Run and test
Open `index.html` in a browser. To run the rule tests (requires Node.js):

```bash
node test.js
```

## Privacy
Requests are processed in your browser and are not sent or saved.

## Limitations
- English only
- May miss or mislabel unfamiliar wording
- Refreshing the page clears your work

## Planned improvements
- Shareable link for client answers
- Version history of scope changes
- Hindi, Telugu and mixed-language support

## Author
Vishal Mali, team vishalmali17903
