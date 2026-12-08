# Zeroth Law portfolio exhibition — 2026-12-08

## Scope
The approved Native Replay HTML is the visual baseline. Only navigation and the recording URL were adapted. No changes to its geometry, camera, rendering algorithms, track interpolation or materials. The complete original C3905 export is vendored byte-for-byte from Imamatdin/zeroth-law-traffic at b8a4c1de97bb371c153a52dd15dc33198f9fd924 (blob e94bbb13ca47f2c8dc30a8a5a7efc77dbd33283d). The original project website remains untouched.

## Routes
- /projects: full-bleed catalogue
- /projects/zeroth-law-traffic: shareable full-page study
- /projects/classic: original catalogue, including minor projects
- /projects/zeroth-law-traffic/technical: original technical write-up
- Other project pages: unchanged

The two exhibition routes share a static HTML document via Next rewrites, with native links from the surrounding Next site and History API navigation within the exhibition. Data is served from the same origin. The original project details are preserved. The full-page document intentionally uses its own layout rather than the standard site chrome.

## Verification
The approved offline excerpt previously matched source IDs and positions at 201 timestamps and rendered 27 pedestrians and 22 other road users at 15.612 s. The full pinned export was decoded with the actual approved decoder in isolation at 2,553 timestamps: 132,117 finite active poses, no class capacity errors. Repeat with `node scripts/check-zeroth-law.mjs`.
The environment blocks HTTP browser navigation and Git/npm network access. The actual Next build, hosted route resolution, full-recording browser playback and Android/WebGL behavior are not verified. Do not merge solely on the isolated data audit. Check the preview on mobile, navigate from home to projects, open the study, reload its URL, use back/forward, test event selection and timeline, verify full-recording status and both archival links. The source contains genuine tracker acquisitions; model size, bearing and ground mapping are illustrative, not calibrated 3D reconstruction.

## Rollback
No main-branch change is required to review this branch. Reverting this integration commit restores the old projects experience. Next project: Datacenter Cooling, after the preview is approved.
