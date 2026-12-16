import { config } from "@remotion/eslint-config-flat";

// Layer boundaries (src/CLAUDE.md): templates and custom shots import other layers only through
// their barrels, plus the two leaf barrels schema/define and engine/kit (the full ones would be circular).
export default [
  ...config,
  { ignores: ["src/hamoudi/**", "src/templates/_registry/**", "vendor/**"] },
  {
    files: ["src/templates/**/*.{ts,tsx}", "src/custom-shots/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { regex: "^\\.\\./\\.\\./(brand|primitives|character)/", message: "Import a layer through its barrel: ../../brand, ../../primitives, ../../character." },
            { regex: "^\\.\\./\\.\\./schema(/index)?$|^\\.\\./\\.\\./schema/(?!define$)", message: "Template code imports ../../schema/define (the full schema barrel is circular here)." },
            { regex: "^\\.\\./\\.\\./engine(/index)?$|^\\.\\./\\.\\./engine/(?!kit$)", message: "Template code imports ../../engine/kit (the full engine barrel imports the registry → circular)." },
            { regex: "^\\.\\./\\.\\./hamoudi", message: "Use Hamoudi through CuedHamoudi (engine/kit), never the 3D source directly." },
          ],
        },
      ],
    },
  },
];
