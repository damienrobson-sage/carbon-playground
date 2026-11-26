import light from "./tokens/Light.tokens.json";
import lightMedium from "./tokens/Light Medium Contrast.tokens.json";
import lightHigh from "./tokens/Light High Contrast.tokens.json";
import dark from "./tokens/Dark.tokens.json";
import darkMedium from "./tokens/Dark Medium Contrast.tokens.json";
import darkHigh from "./tokens/Dark High Contrast.tokens.json";
import styles from "./MobileColourSchemes.module.css";

const schemes = [
  { name: "Light", tokens: light.Schemes },
  { name: "Light Medium Contrast", tokens: lightMedium.Schemes },
  { name: "Light High Contrast", tokens: lightHigh.Schemes },
  { name: "Dark", tokens: dark.Schemes },
  { name: "Dark Medium Contrast", tokens: darkMedium.Schemes },
  { name: "Dark High Contrast", tokens: darkHigh.Schemes },
];

const tokenKeys = Object.keys(light.Schemes) as (keyof typeof light.Schemes)[];

// WCAG relative luminance for the six-digit sRGB hex values in the tokens.
const relativeLuminance = (hex: string) => {
  const channels = [1, 3, 5].map((offset) => {
    const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const contrastRatio = (foreground: string, background: string) => {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
};

const MobileColourSchemes = () => {
  return (
    <div className={styles.container}>
      <h1>Mobile colour schemes</h1>
      <div className={styles.scrollContainer} tabIndex={0} role="region" aria-label="Mobile colour scheme comparison">
        <table className={styles.table}>
          <caption>
            Each token colour on its scheme’s Background colour.
          </caption>
          <thead>
            <tr>
              <th scope="col">Key</th>
              {schemes.map(({ name }) => (
                <th key={name} scope="col">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tokenKeys.map((key) => (
              <tr key={key}>
                <th scope="row">{key}</th>
                {schemes.map(({ name, tokens }) => {
                  const foreground = tokens[key].$value.hex;
                  const background = tokens.Background.$value.hex;
                  const contrast = contrastRatio(foreground, background);
                  const ratio = contrast.toFixed(2);
                  const contrastClass = contrast < 3
                    ? styles.failsBoth
                    : contrast < 4.5
                      ? styles.largeTextOnly
                      : undefined;
                  const contrastStatus = contrast < 3
                    ? "Fails minimum contrast for regular and large text"
                    : contrast < 4.5
                      ? "Passes minimum contrast for large text only"
                      : "Passes minimum contrast for regular and large text";

                  return (
                    <td key={name} className={contrastClass} title={contrastStatus}>
                      <div
                        className={styles.preview}
                        style={{ backgroundColor: background }}
                        role="img"
                        aria-label={`${name}: ${key} ${foreground} on Background ${background}`}
                        title={`${foreground} on ${background}`}
                      >
                        <div
                          className={styles.swatch}
                          style={{ backgroundColor: foreground }}
                        />
                      </div>
                      <div className={styles.footer}>
                        <div><code>{foreground}</code></div>
                        <div aria-label={`Contrast ratio ${ratio} to 1. ${contrastStatus}`}>
                          {ratio}:1
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MobileColourSchemes;
