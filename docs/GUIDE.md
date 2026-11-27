# Reelkit DM guide: from zero to your first automation

**English** · [Español](GUIA.md)

This guide is for you if you have never used a terminal. At the end you have your own Reelkit DM live, and an automation that DMs your link when someone comments a word.

There are two ways. Pick one:

- **Way A: an AI does it with you** (recommended). Claude Code runs the commands and tells you what to click. You only click where it asks.
- **Way B: you do it yourself**, step by step, with this guide.

Time: about 45 minutes. Most of it is clicking on Meta's site.

---

## Before you start

You need 4 things. All of them are free.

1. **An Instagram professional account.** In the Instagram app: Settings → Account type and tools → Switch to professional account. Pick Creator or Business.
2. **A Facebook account** you can log in to. It is used once, to register your app with Meta.
3. **A computer** with Windows, Mac or Linux.
4. **Node.js 22 or newer.** Get it from [nodejs.org](https://nodejs.org) (the big "LTS" button) and install it. To check, open a terminal and type `node -v`.

The Cloudflare account (where Reelkit DM runs) is made during setup.

**One Instagram account = one install.** For a second account, do it all again in another folder (see "Another Instagram account" at the end).

**Never run two DM tools on the same account.** If Manychat or another bot already answers on that account, every comment gets 2 DMs. Turn the other tool off first.

---

## Step 1. Get Reelkit DM

Open a terminal. On Windows it is **PowerShell**; on a Mac it is the **Terminal** app. Paste this line and press Enter:

```
git clone https://github.com/zetazetazone/reelkit-dm.git
```

Then this one:

```
cd reelkit-dm
```

Does it say it doesn't know `git`? Install it from [git-scm.com](https://git-scm.com), close the terminal, open it again and repeat.

---

## Way A: an AI does it with you

1. Install [Claude Code](https://claude.com/claude-code).
2. In the terminal, inside the `reelkit-dm` folder, type `claude` and press Enter.
3. Paste this message:

```
Set up Reelkit DM for my Instagram account. Follow SETUP.md step by step.
Talk to me in plain words, one thing at a time.
Ask me what you need before you start.
When it is set up, help me make my first automation:
when someone comments a keyword on a reel, they get my link by DM.
```

Claude reads `SETUP.md` (the guide for AIs in the folder), runs the commands and tells you when to click. Never paste passwords or keys in the chat: when one is needed, it tells you which file to paste it into.

Go on at "Step 5. Test it" when Claude says it is done.

---

## Way B: you do it yourself

### Step 2. Run setup

In the terminal, inside the `reelkit-dm` folder:

```
npm run setup
```

It asks some questions. Type the answer and press Enter:

1. **Console language:** `en` for English, `es` for Spanish.
2. **Your Instagram username**, without the @.
3. **Your name or your business's name.** It is shown on your privacy page, which Meta requires.
4. **A contact email.** Also shown on that page.
5. **Your website** (you can leave it empty) and **one link** your DMs can send.

Then Cloudflare opens in your browser. Log in or make a free account, and click **Allow**.

Setup makes your database, puts Reelkit DM live and writes the file **MY-SETUP.md** in the folder. It stops at "Waiting on the Meta app". That is normal.

If it stops earlier, read what it says: it always tells you what to do. After you fix it, run `npm run setup` again. It goes on where it stopped.

### Step 3. Make your Meta app

Instagram only lets apps registered with Meta send DMs. It is free.

1. Open **MY-SETUP.md** (in the `reelkit-dm` folder). It has 9 steps with your own values filled in, ready to copy and paste.
2. Go to [developers.facebook.com/apps](https://developers.facebook.com/apps) and do the 9 steps, one at a time.
3. In step 4 you see the **Instagram app ID** (a number) and the **Instagram app secret** (a secret key).
4. Open the `.env` file in the folder with Notepad. Paste the secret after `META_APP_SECRET=` and save. Do not paste it anywhere else.
5. In the terminal, run this with your number:

```
npm run setup -- --app-id=YOUR_APP_NUMBER
```

Meta moves its screens often. If a button is not where a step says, look for the closest name on the same page.

### Step 4. Connect your Instagram

1. On a computer, open your console's address (it is in MY-SETUP.md) with `/login` at the end.
2. Click **Log in with Instagram**.
3. Log in with your Instagram account and accept the permissions.
4. In the terminal, run:

```
npm run check
```

Every line should have a ✓, except "Nothing has ever arrived from Instagram". Step 5 fixes that.

---

## Step 5. Test it

You need **another** Instagram account (a friend's, or a test one). A message to yourself doesn't count.

1. From the other account, DM your account. It shows in the **Inbox** of your console within seconds.
2. If it doesn't: it is almost always Meta step 9 (the app is not **Live**) or step 5 (webhooks).

---

## Step 6. Your first automation

**Comment → DM with your link.**

1. In the console, click **Automation** → **New Automation**.
2. Pick the template **Comment keyword → DM link**.
3. Click the **When...** card. Pick the reel (or **Any Post or Reel**) and type the keyword, for example `GUIDE`.
4. Click the **Send Message** card. Write the DM and put your link on the button.
5. Click **Test**. It gives you a 3-digit code. DM it from the other account to see the whole flow.
6. Click **Publish**.
7. Comment `GUIDE` on the reel from the other account. The DM arrives in about a second.

### More recipes

| You want | Use the template |
| --- | --- |
| Send the link only to people who follow you, and ask the rest to follow first | **Comment keyword → link for followers** |
| Someone DMs a word and gets the link, with a reminder if they go quiet | **DM keyword → link + follow-up** |
| Thank people who reply to your story | **Story reply → tag and hand to the AI** |
| Thank people who mention you in their story | **Story Mention Reply** |

The pieces you can add in the editor:

- **Send Message**: text, link buttons, buttons that go on in the flow, and quick replies.
- **Smart Delay**: wait minutes, hours or days before the next step.
- **Condition**: split by tag, stage, keyword, or if they follow you (**Follows you** / **Doesn't follow you**).
- **Actions**: add or remove tags, change the stage, start another automation.
- **Randomizer**: an A/B test that sends each person down a random path.

**An Instagram rule:** automated messages only go out within 24 hours of the person's last message, comment or button tap.

---

## Every day

| Command | What it does |
| --- | --- |
| `npm run check` | Checks that everything works and says how to fix what doesn't. |
| `npm run update` | Gets the new version and puts it live. Your settings are never touched. |
| `npm run preview` | A practice console on your computer, with made-up data. It sends nothing. |

**Phone alerts (recommended):** install the free **ntfy** app, subscribe to a topic with a long, random name, put that name in `.env` after `ALERT_TOPIC=` and run `npm run setup`. It tells you when something keeps failing.

---

## Another Instagram account

Each account has its own install, in its own folder:

```
git clone https://github.com/zetazetazone/reelkit-dm.git reelkit-dm-two
cd reelkit-dm-two
npm run setup -- --name=reelkit-dm-two
```

Then do steps 3 to 6 with the new account. Each account needs its own Meta app.

---

## If something fails

1. Run `npm run check`. It says what is wrong and how to fix it.
2. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
3. Or open `claude` in the folder and type: "Run npm run check and help me fix what fails."

Never share `.env` or `MY-SETUP.md`: they hold your keys and your password.
