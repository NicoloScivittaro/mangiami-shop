import {
  options,
  colors,
  initialCake,
  validateStep,
  validatePhoto,
  localDate,
  requestMessage,
  whatsappLink,
  type CakeRequest,
} from "./model";
const esc = (v: string) =>
  v.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export function initConfigurator(
  onChange: (c: CakeRequest) => void,
  notify: (s: string) => void,
) {
  let state = { ...initialCake },
    step = 0;
  const photos: { file: File; url: string }[] = [];
  const form = document.querySelector<HTMLFormElement>(".config-form")!,
    body = form.querySelector<HTMLElement>(".config-body")!,
    error = form.querySelector<HTMLElement>(".form-error")!,
    next = form.querySelector<HTMLButtonElement>(".config-next")!,
    back = form.querySelector<HTMLButtonElement>(".config-back")!;
  const select = (title: string, key: "portions" | "base" | "filling") =>
    `<label class="field">${title}<select name="${key}">${options[key].map((s) => `<option ${state[key] === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>`;
  const choices = (key: "occasion" | "decoration") =>
    `<div class="choice-list">${options[key].map((v) => `<button type="button" data-choice="${key}" data-value="${v}" aria-pressed="${state[key] === v}">${v}<span aria-hidden="true">${state[key] === v ? "✓" : "+"}</span></button>`).join("")}</div>`;
  function update() {
    onChange({ ...state });
    document.querySelector(".cake-writing")!.textContent = state.writing;
    document.querySelector(".portion-preview")!.textContent = state.portions;
  }
  function render() {
    error.textContent = "";
    form.querySelectorAll(".config-steps li").forEach((li, i) => {
      li.classList.toggle("active", i === step);
      li.classList.toggle("done", i < step);
      li.setAttribute("aria-current", i === step ? "step" : "false");
    });
    form.querySelector(".config-step-number")!.textContent =
      String(step + 1).padStart(2, "0") + " / 05";
    back.disabled = step === 0;
    next.hidden = step === 4;
    back.textContent = step === 4 ? "Modifica i dettagli" : "Indietro";
    next.innerHTML =
      step === 3
        ? 'Rivedi la tua creazione <span aria-hidden="true">↗</span>'
        : 'Continua <span aria-hidden="true">↗</span>';
    if (step === 0)
      body.innerHTML = `<h3>Che cosa festeggiamo?</h3><p>Le occasioni cambiano.<br/>La voglia di qualcosa di speciale resta.</p>${choices("occasion")}${select("Quante persone? (Indicativo)", "portions")}<small class="field-help">Dimensioni e porzioni effettive da concordare.</small>`;
    if (step === 1)
      body.innerHTML = `<h3>Il cuore del desiderio.</h3><p>Cominciamo da quello che ti piace di più.</p><div class="flavor-fields">${select("La base", "base")}${select("La farcitura", "filling")}</div><div class="flavor-pair"><span class="flavor-dot"></span><p>Una combinazione tutta da immaginare.<br/>Gusti illustrativi da verificare con il laboratorio.</p></div>`;
    if (step === 2)
      body.innerHTML = `<h3>Il tuo tocco.</h3><p>Una sfumatura, un piccolo dettaglio.<br/>È qui che diventa tua.</p><fieldset class="color-field"><legend>Il colore della crema</legend><div class="swatches">${options.color.map((c) => `<button type="button" data-color="${c}" style="--swatch:${colors[c]}" aria-label="${c}" aria-pressed="${state.color === c}"><i></i><span>${c}</span></button>`).join("")}</div></fieldset><span class="field-label">La decorazione</span>${choices("decoration")}`;
    if (step === 3)
      body.innerHTML = `<h3>Le ultime dolcezze.</h3><p>Le parole e il giorno da ricordare.</p><label class="field">La scritta sulla torta (facoltativa)<input name="writing" maxlength="40" placeholder="Es. Auguri, Sofia!" value="${esc(state.writing)}"/><small class="writing-count">${state.writing.length} / 40</small></label><label class="field">Data desiderata<input name="date" type="date" min="${localDate()}" value="${esc(state.date)}"/></label><label class="field">Altri dettagli (facoltativi)<textarea name="notes" maxlength="600" placeholder="Tema della festa, colori o piccoli desideri…">${esc(state.notes)}</textarea></label><label class="upload-zone">Un’immagine vale mille desideri.<small>Aggiungi fino a 3 riferimenti · JPG, PNG, WebP · max 8 MB ciascuno.<br/>Solo sul tuo dispositivo. Niente foto di persone o dati sensibili.</small><input type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Immagini di riferimento"/></label><div class="photo-previews"></div>`;
    if (step === 4) {
      body.innerHTML = `<span class="summary-label">IL TUO DESIDERIO, MESSO NERO SU CREMA.</span><h3>Quasi pronta<br/>per essere <em>reale.</em></h3><dl class="cake-summary">${[
        ["Occasione", state.occasion],
        ["Persone", state.portions + " · indicative"],
        ["Gusti", state.base + " e " + state.filling],
        ["Stile", state.color + " / " + state.decoration],
        ["Scritta", state.writing || "Nessuna"],
        ["Data desiderata", state.date.split("-").reverse().join("/")],
        ["Note", state.notes || "Nessuna"],
        ["Riferimenti", photos.length + " immagini · da allegare manualmente"],
      ]
        .map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`)
        .join(
          "",
        )}</dl><p class="summary-note">Controlla i dettagli prima di aprire WhatsApp. Si aprirà la chat con il riepilogo: potrai modificarlo e scegliere se inviarlo. Le immagini non vengono trasferite e devono essere allegate manualmente. Nessun ordine è confermato.</p><a class="button whatsapp-link" target="_blank" rel="noopener noreferrer">Apri la richiesta su WhatsApp <span aria-hidden="true">↗</span></a><button type="button" class="copy-request text-link">Copia il riepilogo</button><details class="message-preview"><summary>Leggi il messaggio completo</summary><pre></pre></details>`;
      body.querySelector<HTMLAnchorElement>(".whatsapp-link")!.href =
        whatsappLink(state, photos.length);
      body.querySelector("pre")!.textContent = requestMessage(
        state,
        photos.length,
      );
      body
        .querySelector(".copy-request")!
        .addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(
              requestMessage(state, photos.length),
            );
            notify("Riepilogo copiato. Nessun messaggio inviato.");
          } catch {
            body.querySelector<HTMLDetailsElement>(".message-preview")!.open =
              true;
            notify("Puoi selezionare il testo del messaggio qui sotto.");
          }
        });
    }
    body.querySelectorAll<HTMLButtonElement>("[data-choice]").forEach(
      (b) =>
        (b.onclick = () => {
          state[b.dataset.choice as "occasion" | "decoration"] =
            b.dataset.value!;
          render();
          update();
        }),
    );
    body.querySelectorAll<HTMLButtonElement>("[data-color]").forEach(
      (b) =>
        (b.onclick = () => {
          state.color = b.dataset.color!;
          render();
          update();
        }),
    );
    body
      .querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("[name]")
      .forEach((input) =>
        input.addEventListener("input", () => {
          state[input.name as keyof CakeRequest] = input.value;
          update();
          const count = body.querySelector(".writing-count");
          if (count) count.textContent = state.writing.length + " / 40";
        }),
      );
    if (step === 3) {
      const input = body.querySelector<HTMLInputElement>("[type=file]")!,
        drop = body.querySelector<HTMLElement>(".upload-zone")!;
      input.onchange = () => void addPhotos(input.files);
      drop.ondragover = (e) => {
        e.preventDefault();
        drop.classList.add("dragging");
      };
      drop.ondragleave = () => drop.classList.remove("dragging");
      drop.ondrop = (e) => {
        e.preventDefault();
        drop.classList.remove("dragging");
        void addPhotos(e.dataTransfer?.files || null);
      };
      renderPhotos();
    }
  }
  let pendingPhotos = 0;
  async function addPhotos(files: FileList | null) {
    if (!files) return;
    pendingPhotos++;
    const issues: string[] = [];
    for (const file of files) {
      let issue = validatePhoto(file, photos.length);
      if (issue) {
        issues.push(issue);
        continue;
      }
      try {
        const b = await createImageBitmap(file);
        b.close();
      } catch {
        issues.push("Immagine non leggibile. Prova un altro file.");
        continue;
      }
      issue = validatePhoto(file, photos.length);
      if (issue) {
        issues.push(issue);
        continue;
      }
      photos.push({ file, url: URL.createObjectURL(file) });
    }
    error.textContent = [...new Set(issues)].join(" ");
    pendingPhotos--;
    renderPhotos();
  }
  function renderPhotos() {
    const host = body.querySelector(".photo-previews");
    if (!host) return;
    host.replaceChildren();
    photos.forEach((p, i) => {
      const div = document.createElement("div");
      const img = document.createElement("img");
      img.src = p.url;
      img.alt = p.file.name;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "×";
      button.setAttribute("aria-label", "Rimuovi " + p.file.name);
      button.onclick = () => {
        URL.revokeObjectURL(p.url);
        photos.splice(i, 1);
        renderPhotos();
      };
      div.append(img, button);
      host.append(div);
    });
  }
  function advance() {
    if (pendingPhotos) {
      error.textContent =
        "Un momento: stiamo preparando le immagini sul tuo dispositivo.";
      return;
    }
    const issue = validateStep(state, step);
    if (issue) {
      error.textContent = issue;
      return;
    }
    step = Math.min(4, step + 1);
    render();
  }
  next.onclick = advance;
  back.onclick = () => {
    step = Math.max(0, step - 1);
    render();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (step < 4) advance();
  };
  window.addEventListener("pagehide", () =>
    photos.forEach((p) => URL.revokeObjectURL(p.url)),
  );
  render();
  update();
  return {
    preset(id: string) {
      const preset =
        id === "cacao"
          ? {
              base: "Cacao",
              filling: "Cioccolato",
              color: "Cacao",
              decoration: "Fiocchi di cioccolato",
            }
          : id === "pistacchio"
            ? {
                base: "Mandorla",
                filling: "Pistacchio",
                color: "Verde pistacchio",
                decoration: "Fiori di zucchero",
              }
            : {
                base: "Vaniglia",
                filling: "Lampone",
                color: "Avorio",
                decoration: "Ciliegie",
              };
      state = { ...state, ...preset };
      step = 0;
      render();
      update();
      document.querySelector("#configuratore")!.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
      notify("Ispirazione applicata. Ora rendila tua.");
    },
  };
}
