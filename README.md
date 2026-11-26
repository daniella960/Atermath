# aftermath. 🌸

**Your money, understood.** A personal money journal for tracking where your salary goes, one expense at a time.

Live site: https://brilliant-melomakarona-23a8ec.netlify.app

---

## What it does

Aftermath works on **salary months**: each salary runs from payday to the day before the next payday (for example, the 28th to the 27th). Whatever you don't spend carries over into the next salary.

| Page | What you'll find |
|---|---|
| **Today** | Salary + leftover from last month − spent = **what's left**, spent today, and a *safe to spend per day* number until payday |
| **Calendar** | The whole month at a glance. Darker days are bigger spending days. Tap a day to see what happened |
| **Salaries** | Every salary month listed. Pick one to see where it went, by category and expense by expense |
| **Insights** | Spending by category, your 7-day rhythm, comparisons with last month, and budget warnings |
| **My Money** | Salary, payday, savings goal, USD ↔ LBP reference rate, and category budgets |
| **Data** | Download a backup (.json), export to Excel (.csv), restore a backup, or start fresh |

### Little things that make it nice
- 💵 **USD and LBP**: every expense keeps its original currency and the exchange rate from the day it was saved. Type `500k` or `1.2m` for lira amounts.
- 🎯 **Budgets per category**, with warnings at 80% and when you go over.
- 🐷 **Savings goal**: set aside before your spending money is calculated.
- ↩️ **Undo** after deleting an expense.
- ⌨️ Press **N** to add an expense fast.
- 📱 Works on phones, with a bottom menu and a big **+** button.

---

## Accounts and saving

Each person has their own account (email + password). Their data is private and follows them to any device.

**How saving works (simple version):**
1. When you log in, Netlify gives your browser a **wristband** (a login token).
2. Every time you add or change something, the app shows the wristband to the server and saves your whole journal to **your own row** in the database.
3. The app also keeps a copy in your browser, so it opens fast and can retry if the internet drops.
4. If the server doesn't recognise the wristband, the app gets a fresh one and tries again before asking you to log in.

The footer shows the status: **Saving… → Saved to your account ✓**.

---

## Tech stack

- **Frontend:** a single HTML file with plain JavaScript and CSS, no framework (`public/index.html`)
- **Accounts:** [Netlify Identity](https://docs.netlify.com/security/secure-access-to-sites/identity/) via `@netlify/identity`
- **Database:** Netlify Database (Postgres) with [Drizzle ORM](https://orm.drizzle.team)
- **API:** one Netlify Function at `/api/data` (`GET` loads your data, `PUT` saves it)
- **Hosting:** Netlify, deployed automatically from this GitHub repo

## Project structure

```
public/
  index.html              ← the whole app (pages, styles, logic, login screen)
netlify/
  functions/
    data.mts              ← the API: checks who you are, then loads or saves your data
  database/
    migrations/           ← creates the user_data table
db/
  schema.ts               ← table definition (one row per account)
  index.ts                ← database connection
netlify.toml              ← tells Netlify to publish the public/ folder
package.json              ← dependencies
drizzle.config.ts         ← database migration settings
```

### Database table: `user_data`

| Column | What it holds |
|---|---|
| `user_id` | The account's ID (primary key) |
| `email` | The account's email |
| `data` | The whole journal as JSON: expenses, settings, budgets |
| `created_at` / `updated_at` | Timestamps |

### An expense looks like this

```json
{
  "id": "m1abc23",
  "amount": 500000,
  "currency": "LBP",
  "category": "food",
  "note": "manoushe & juice",
  "date": "2026-11-26",
  "rate": 89500,
  "createdAt": 1795680000000
}
```

---

## Deploying

The site deploys **automatically** whenever something changes on the `main` branch of this repo.

To change something:
1. Open the file on GitHub and click ✏️ **Edit**
2. Make the change and click **Commit changes**
3. Netlify rebuilds and publishes in 1–2 minutes (check the **Deploys** page)

⚠️ **Don't use Netlify Drop for this site.** Drop only uploads the website pages, not the server function, so saving to accounts would stop working.

### Netlify settings
- **Build command:** *(empty)*
- **Publish directory:** `public`
- **Identity:** enabled. Turn on **Autoconfirm** if you want new users to log in without confirming their email first.

---

## Roadmap ideas

- [ ] Repeating bills (rent, internet, phone) added automatically each month
- [ ] Extra income (freelance, side business) that adds to what's left
- [ ] No-spend streak 🔥
- [ ] Install on the phone home screen like a real app (PWA)

---

*No judgment. Just clarity.* 💗
