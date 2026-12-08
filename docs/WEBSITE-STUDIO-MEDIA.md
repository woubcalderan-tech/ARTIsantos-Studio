# Website Studio media specifications

Approved defaults were measured at 1440 × 900, 768 × 1024, and 390 × 844. Source dimensions are recommendations for the current local reference assets and component crops. Uploading these dimensions in a future milestone may still require a focal adjustment. The fixed grid and responsive rules remain owned by the storefront styles.

| Editable slot | When used | Recommended ratio and resolution | Orientation and fit | Measured container at desktop / tablet / mobile |
| --- | --- | --- | --- | --- |
| Desktop hero | Above 780 px | 24:13, 1920 × 1040 px | Landscape, cover with adjustable focal point | 1440 × 784 / switches source / switches source |
| Tablet and mobile hero | At or below 620 px and 621–780 px | Mobile source 13:18 at 780 × 1080 px. Tablet crop 3:2 at 1440 × 960 px. | Portrait source for mobile, landscape cover crop from the same source for tablet. | Desktop uses separate source / 768 × 520 / 390 × 540 |
| Each of six category and commission cards | Above 560 px | 9:10, 900 × 1000 px | Portrait, cover with adjustable focal point | 329 × 366 / 322 × 358 / switches to square |
| Each of six category and commission cards | At or below 560 px | 1:1, 800 × 800 px | Square, cover with adjustable focal point | Desktop and tablet use portrait / 350 × 350 |
| Each featured collection cover | Wide desktop, tablet split layout, and stacked mobile at or below 680 px | 7:6 at 1400 × 1200 px, 9:10 at 900 × 1000 px, 14:9 at 1120 × 720 px | Landscape, portrait, and landscape respectively. Shared source, cover with adjustable focal point. | 717 × 620 / 387 × 431 / 350 × 226 |
| Every slide in each of the three workshop carousels | All widths | 4:3, 1200 × 900 px | Landscape, cover with adjustable focal point | 303 × 227 / 315 × 236 / 328 × 246 |

The media field displays the responsive specification before the preview or asset picker. Its preview applies the focal position and defaults to the first ratio. Shared media slots let the administrator switch between the documented viewport crops. Natural dimensions appear after decode. A ratio deviation above 12% or effective cover resolution below the recommendation gives a non-blocking warning for the corresponding viewport variant. Content validation restricts references to the local media manifest and focal positions in the approved list. The existing header and footer wordmarks are styled text. Neither has an image slot. The remaining homepage sections have no media fields.

For A3.4, preserve the specification-first layout when adding upload and permanent asset storage. Reuse the field contract, add trusted validation and stable asset identifiers, and retain original files when updating draft references. Use approved credentials and backend authorization for writes. Review crop previews, metadata integrity, and storage policies before connecting publishing.

The A3.4 picker reuses these slot specifications in both asset comparison and non-destructive crop preview. The Media Library manages original and derivative metadata separately. The derivation and validation rules are in [the A3.4 technical report](WEBSITE-STUDIO-A3.4.md).
