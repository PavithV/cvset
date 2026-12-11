<div align="center">

# 📄 CVset

**Elegant LaTeX resumes without writing a single line of TeX.**

Pick a template, fill in your details, press <kbd>Make</kbd> and get a polished PDF.

**[Try it live → pavith.runs-on.dev](https://pavith.runs-on.dev/)**

[![CI](https://github.com/PavithV/cvset/actions/workflows/ci.yaml/badge.svg)](https://github.com/PavithV/cvset/actions/workflows/ci.yaml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![styled-components](https://img.shields.io/badge/styled--components-DB7093?style=for-the-badge&logo=styledcomponents&logoColor=white)
![React Hook Form](https://img.shields.io/badge/React_Hook_Form-EC5990?style=for-the-badge&logo=reacthookform&logoColor=white)
![LaTeX](https://img.shields.io/badge/LaTeX-008080?style=for-the-badge&logo=latex&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

</div>

> [!NOTE]
> This project is based on [**resumake.io**](https://github.com/saadq/resumake.io), originally created by [Saad Quadri (@saadq)](https://github.com/saadq). All credit for the original idea and app goes to him.

## ✨ Features

- 🎨 **12 LaTeX templates**: switch at any time and see how your resume looks in each design
- 👀 **Live PDF preview** right next to the form
- 📥 **Import** an existing resume from a [JSON Resume](https://jsonresume.org) file
- 📤 **Export** as PDF, LaTeX source (`.zip`) or JSON
- 📱 **Works on phones**: switch between editing and the PDF preview with one tap
- 💾 **Autosave**: your data stays in your browser between sessions
- 🧩 **Flexible sections**: profile, education, work, skills, projects and awards, each with custom headings, in the order you choose (↑/↓ in the sidebar)

## 🖼️ Templates

<table>
  <tr>
    <td align="center"><img src="public/templates/previews/1.png" width="250" alt="Template 1"><br>Template 1</td>
    <td align="center"><img src="public/templates/previews/2.png" width="250" alt="Template 2"><br>Template 2</td>
    <td align="center"><img src="public/templates/previews/3.png" width="250" alt="Template 3"><br>Template 3</td>
  </tr>
  <tr>
    <td align="center"><img src="public/templates/previews/4.png" width="250" alt="Template 4"><br>Template 4</td>
    <td align="center"><img src="public/templates/previews/5.png" width="250" alt="Template 5"><br>Template 5</td>
    <td align="center"><img src="public/templates/previews/6.png" width="250" alt="Template 6"><br>Template 6</td>
  </tr>
  <tr>
    <td align="center"><img src="public/templates/previews/7.png" width="250" alt="Template 7"><br>Template 7</td>
    <td align="center"><img src="public/templates/previews/8.png" width="250" alt="Template 8"><br>Template 8</td>
    <td align="center"><img src="public/templates/previews/9.png" width="250" alt="Template 9"><br>Template 9</td>
  </tr>
  <tr>
    <td align="center"><img src="public/templates/previews/10.png" width="250" alt="Template 10"><br>Template 10</td>
    <td align="center"><img src="public/templates/previews/11.png" width="250" alt="Template 11"><br>Template 11</td>
    <td align="center"><img src="public/templates/previews/12.png" width="250" alt="Template 12"><br>Template 12</td>
  </tr>
</table>

## 🚀 Getting Started

Requires **Node.js 20** or newer.

```bash
git clone https://github.com/PavithV/cvset.git
cd cvset
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Command                | What it does                     |
| ---------------------- | -------------------------------- |
| `npm run dev`          | Start the dev server             |
| `npm run build`        | Build for production             |
| `npm start`            | Run the production build         |
| `npm test`             | Run the template tests           |
| `npm run lint`         | Lint the code                    |
| `npm run format`       | Format the code with Prettier    |

## 🖨️ Self-hosting the LaTeX compiler

By default the PDF is built by [latex.ytotech.com](https://latex.ytotech.com), which has a fair-use quota. [`compiler/`](compiler) contains a small compile server with the same API that you can host yourself, for example on Render's free plan:

1. In Render, choose **New → Blueprint** and select this repository. It picks up [`render.yaml`](render.yaml) and builds the Docker image from `compiler/`.
2. Optionally set `ALLOWED_ORIGINS` to your app's URL (e.g. `https://your-app.vercel.app`) so only your app can call the server.
3. In Vercel (or `.env.local`), set `NEXT_PUBLIC_LATEX_COMPILER_URL` to the server's URL (e.g. `https://resumake-latex.onrender.com`) and redeploy.

Free Render services sleep after 15 minutes without requests, and waking up takes about a minute. The app pings the server as soon as it loads, so it is usually awake by the time you press <kbd>Make</kbd>.

To run it locally instead:

```bash
docker build -t cvset-latex compiler
docker run -p 8080:8080 cvset-latex
# then start the app with NEXT_PUBLIC_LATEX_COMPILER_URL=http://localhost:8080
```

| Variable                | Default | What it does                                   |
| ----------------------- | ------- | ---------------------------------------------- |
| `PORT`                  | `8080`  | Port the server listens on                     |
| `ALLOWED_ORIGINS`       | `*`     | Comma-separated origins allowed by CORS (`*` matches one part of a host name, e.g. `https://*.vercel.app`) |
| `RATE_LIMIT_PER_MINUTE` | `20`    | Builds allowed per client IP and minute        |
| `COMPILE_TIMEOUT_MS`    | `90000` | Maximum time for one LaTeX run                 |

## 🔒 Privacy

Your resume is stored only in your browser. To build the PDF, the generated LaTeX (including your personal data) is sent to the LaTeX compile server: by default the third-party service [latex.ytotech.com](https://latex.ytotech.com), or your own server if you set `NEXT_PUBLIC_LATEX_COMPILER_URL`.

## 🙏 Credits

- [**Saad Quadri**](https://github.com/saadq), creator of the original [resumake.io](https://github.com/saadq/resumake.io)

Many thanks to the creators of the LaTeX templates used in this project:

- [Rensselaer Career Development Center](https://www.rpi.edu/dept/arc/training/latex/resumes/)
- [Byungjin Park](https://github.com/posquit0)
- [Scott Clark](https://github.com/sc932)
- [Debarghya Das](https://github.com/deedy)
- [Xavier Danaux](https://github.com/xdanaux)
- [Ratul Saha](https://github.com/RatulSaha)
- [Daniil Belyakov](https://github.com/dnl-blkv)
- [Frits Wenneker](https://www.overleaf.com/latex/templates/your-new-cv/xqzhcmqkqrtw)

Templates 10–12 are LaTeX adaptations of the [JSON Resume](https://jsonresume.org) themes [Pro](https://jsonresume.org/themes/pro), [Harvard Classic](https://jsonresume.org/themes/harvard-classic) and [Jake Technical](https://jsonresume.org/themes/jake-technical) by the JSON Resume contributors (MIT). They use the fonts [Source Serif 4](https://github.com/adobe-fonts/source-serif), [Libre Baskerville](https://github.com/impallari/Libre-Baskerville), [Libre Franklin](https://github.com/impallari/Libre-Franklin) (all SIL Open Font License) and [TeX Gyre Heros](https://www.gust.org.pl/projects/e-foundry/tex-gyre) (GUST Font License). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## 📝 License

[MIT](LICENSE) © Saad Quadri
