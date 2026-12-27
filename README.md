# Desire Street — New Orleans Explorer (real-map edition)

A static Three.js first-person walking game set around 1932 Desire Street,
New Orleans. This edition replaces the fictional street grid with real New Orleans
GIS geometry and public-domain aerial imagery, packaged locally.

## Deploy to GitHub Pages

Extract the ZIP and upload all files to the publishing directory of your GitHub Pages
site. To keep your existing portfolio, use a subfolder such as desire-street/ and
replace the previous game files with these. All paths are relative and no build,
backend, external API key or runtime web service is required.

For a separate public GitHub repository, under Settings > Pages choose Deploy from
a branch, main, /(root). Open the URL GitHub provides after deployment.

For local development, run python -m http.server 8000 in the extracted folder
and open http://localhost:8000/. Do not open index.html directly using file://.

## Controls

- Start on Desire Street in first person. Look down to see your feet. C toggles the optional follow camera.
- W/A/S/D — walk and strafe; Shift — sprint
- Mouse — look; if pointer lock is unavailable, drag or use arrow keys
- Escape — pause; R — return to the starting point
- L — cycle lighting; V — toggle aerial/street-level camera
- Mobile — joystick, drag to look, and run button

## Data and limitations

The world covers approximately 770 × 770 meters around the requested address.
The ground and aerial minimap use the orthophoto, and the roof surfaces sample
the same geographically registered image. Building outlines and road centerlines
are mapped by the City of New Orleans. Road widths, building elevations, roof
pitch, street-level façades, signs, vehicles and utility props are illustrative.
Tree canopies are approximations detected from green areas of the aerial image.
The game is not a verified survey or a street-view scan.

Sources (retrieved December 18, 2026):
* USGS, USDA National Agriculture Imagery Program (NAIP), The National Map,
  public-domain orthoimagery. USGSNAIPImagery ImageServer:
  https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer
* City of New Orleans, Building Footprint:
  https://data.nola.gov/Real-Estate-Land-Records/Building-Footprint/prh5-qsuf
* City of New Orleans, Centerline:
  https://data.nola.gov/resource/22q2-dqpb.geojson
* City of New Orleans, Site Address Point:
  https://data.nola.gov/resource/hfvu-md72.json

aerial.jpg is the orthophoto (1536 × 1536 pixels). map-data.js contains derived
world-space GIS geometry. game.js implements the scene, controls and collision
detection. Three.js r160 is locally bundled under the MIT license in
THREE-LICENSE.txt.

Hardware-accelerated WebGL is recommended, especially on older devices.
