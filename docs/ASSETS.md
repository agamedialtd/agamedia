# Assets: where things go and what is needed

## 1. Where to put files

Drop every raw file into `assets-inbox/`. Do not rename, move or optimise anything first. That folder is ignored by git and never served by the website.

```
assets-inbox/
  brand/            logo files, favicon source, any brand notes
  work/
    noc-voting-platform/
    okoiya/
    goshbeth/
    rccg-rehoboth-centre/
    lush-hairs/
  team/             founder photograph
  testimonials/     author photographs
  documents/        testimonial text, project notes, anything written
```

When files are in place, tell Cline. Cline resizes, converts to WebP, strips metadata and writes the publishable versions into `public/images/...`, then records alt text and dimensions.

File naming: lower case, hyphens, no spaces. `vote-confirmation.jpg`, not `IMG_4821 (1).JPG`.

## 2. Specification

| Asset | Format | Size | Notes |
|---|---|---|---|
| Primary logo | SVG | any | vector, transparent background, no baked-in shadow |
| Logo fallback | PNG | 1200px wide, transparent | only if no SVG exists |
| Favicon source | SVG or PNG | 512x512 | simplified mark, must read at 16px |
| Project images | JPG or PNG | longest side 2400px | originals can be larger, they will be resized |
| Founder photograph | JPG | longest side 2000px | natural light, real workspace, no stock imagery |
| Testimonial portraits | JPG | 800x800 | face centred, square crop |
| Social preview | JPG | 1200x630 | can be produced by us from the logo plus a project image |

Images with text baked in (screenshots) are welcome. Do not apply filters, borders or phone frames.

## 3. What is still missing (checklist)

**Brand**
- [ ] Logo, vector
- [ ] Favicon source
- [ ] Any existing brand notes or colour references

**Identity and contact**
- [ ] Business email address used for enquiries
- [ ] WhatsApp number to display
- [ ] Business location to display (city and country is enough)
- [ ] Social profile URLs
- [ ] Final domain name

**Portfolio, one block per project**
- [ ] Your role on the project (owner, sole developer, designer, contributor)
- [ ] Client or organisation name as it may be published
- [ ] Industry
- [ ] Completion year
- [ ] Technology used
- [ ] What the client needed before you started
- [ ] What you built, in plain language
- [ ] Deliverables list
- [ ] Any verified outcome (numbers only if you can evidence them)
- [ ] 2 to 5 images: interface screens, before and after, or real photography

**Testimonials**
- [ ] Exact quote text, unedited
- [ ] Author name, role, organisation
- [ ] Written permission to publish
- [ ] Optional portrait

**About**
- [ ] Founder photograph
- [ ] Short founder story in your own words
- [ ] Years of relevant experience and in what
- [ ] Company values, three to five

**Insights**
- [ ] Three article drafts, or none at all and the section stays hidden