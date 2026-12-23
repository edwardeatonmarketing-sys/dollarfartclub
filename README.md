# The Dollar Fart Club Club: setup guide

Pay £1, send a fart in a box. Pay £10, send a Fart Symphony. This folder is the whole website.

## Demo mode (works straight away)

With no Stripe key and no database, the site runs in **demo mode**. Nobody pays, a green banner says so, and box links still work for real on any phone, with the link preview. Import it into Vercel and it's live at `yourproject.vercel.app`. Do steps 3 and 4 below and demo mode switches off by itself.

**Time:** about 1 hour. **Cost:** £0 to test, plus about £10/year for a domain when you go live.
You don't need to write any code.

---

## 1. Put the code on GitHub (10 min)

1. Make a free account at **github.com**.
2. Click **+ → New repository**. Name it `dollarfart`, choose **Private**, then click **Create**.
3. On the new repository page, click **uploading an existing file**.
4. Drag in **everything inside this folder** (the `app` and `public` folders, `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `README.md`), then click **Commit changes**.

## 2. Put it online with Vercel (5 min)

1. Go to **vercel.com** and choose **Sign up → Continue with GitHub**.
2. Click **Add New → Project**, find `dollarfart`, then click **Import → Deploy**.
3. You get a free address like `dollarfart-abc.vercel.app`. The home page works now, but paying doesn't yet.

## 3. Add the database (3 min)

This stores each box: which fart it holds, whether it's been paid for and when it was opened.

1. In your Vercel project, open the **Storage** tab, then **Create Database → Upstash for Redis** (the free plan is fine).
2. Click **Connect** to attach it to the `dollarfart` project. Vercel adds the keys for you.

## 4. Connect Stripe (15 min)

1. Make an account at **stripe.com**. Leave the **Test mode** switch ON for now.
2. Go to **Developers → API keys** and copy the **Secret key** (it starts `sk_test_`).
3. In Vercel, open **Settings → Environment Variables** and add these three:

| Name | Value |
|---|---|
| `STRIPE_SECRET_KEY` | the `sk_test_...` key |
| `SITE_URL` | your Vercel address, e.g. `https://dollarfart-abc.vercel.app` (no slash at the end) |
| `CONTACT_EMAIL` | your email address |

4. Go to **Deployments**, click **⋯ on the latest one → Redeploy**.

## 5. Test it (5 min)

1. Open your site, pick a fart and click **Pay**.
2. Pay with the test card **4242 4242 4242 4242**, any future expiry date, any CVC and any postcode.
3. You land on the "Box packed" page with your link. Open the link on your phone, tap the box and you should hear the fart.
4. Go back to the "Box packed" page. Within about 15 seconds it should say **Opened**.

## 6. Go live (30 min + Stripe's checks)

1. In Stripe, click **Activate payments**. Fill in your details (you can sign up as an individual or sole trader) and your bank account.
2. Edit **`app/terms/page.js`** on GitHub so it has your name and contact details. Stripe checks that you have terms and a refund policy.
3. Buy your domain from any registrar (Cloudflare, Namecheap, Porkbun…). In Vercel, open **Settings → Domains**, add it and follow the DNS steps it shows you.
4. Change the Vercel variables: set `STRIPE_SECRET_KEY` to your **live** key (`sk_live_...`) and `SITE_URL` to `https://yourdomain.com`. Then **Redeploy**.
5. Pay £1 with your own real card to check everything works.

---

## Changing things

Edit files on GitHub with the ✏️ pencil icon. Vercel updates the site automatically within about a minute.

- **Prices, fart names, tunes:** `app/lib/catalog.js`. Prices are in pence, so `100` = £1 and `1000` = £10.
- **Using real recorded farts (recommended):** upload MP3s to `public/sounds/` (e.g. `public/sounds/classic.mp3`). Then in `catalog.js` add `file: "/sounds/classic.mp3",` to that fart. If the file doesn't load, the generated fart plays instead. Keep each one under 3 seconds and under 200 KB. Only use recordings you made or own.
- **New symphony tunes:** add to `TUNES` in `catalog.js`. Only use tunes that are out of copyright (roughly, composers who died 70+ years ago, like Beethoven or traditional carols). Don't use pop songs or film themes.

## Where things are

- **Payments and refunds:** Stripe dashboard → Payments.
- **Reported boxes:** Vercel → Storage → your Upstash database → **Data Browser** → the `reports` key. A reported box stops opening straight away.
- **Each box:** keys named `box:xxxxxxxxx` in the same Data Browser.

## How it works

1. The sender picks a fart and pays on Stripe's own checkout page. Card details never touch your site, and Apple Pay and Google Pay work automatically.
2. The site saves the box under a random code. Unpaid boxes delete themselves after a day.
3. The sender gets a link like `yourdomain.com/b/k3x9p2m7q` and sends it.
4. The box only opens if Stripe confirms it was paid for, so nobody can make free ones.
5. When the recipient opens it, the sender's page changes to "Opened 💨".
