import { config } from "@remotion/eslint-config-flat";

// Layer boundaries (src/CLAUDE.md): templates and custom shots import other layers only through
// their barrels, plus the two leaf barrels schema/define and engine/kit (the full ones would be circular).
export default [
  ...config,
  { ignores: ["src/hamoudi/**", "src/templates/_registry/**", "src/library/_registry/**", "src/library/agpl/_openmontage/**", "vendor/**"] },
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
  {
    // the component library: src/library/<category>/<id>/ (one level deeper than templates)
    files: ["src/library/**/*.{ts,tsx}"],
    ignores: ["src/library/_registry/**", "src/library/agpl/_openmontage/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { regex: "^\\.\\./\\.\\./\\.\\./(brand|primitives|character)/", message: "Import a layer through its barrel: ../../../brand, ../../../primitives." },
            { regex: "^\\.\\./\\.\\./\\.\\./schema(/index)?$|^\\.\\./\\.\\./\\.\\./schema/(?!component$)", message: "Library code imports ../../../schema/component only (common imports the library registry → circular)." },
            { regex: "^\\.\\./\\.\\./\\.\\./engine(/index)?$|^\\.\\./\\.\\./\\.\\./engine/(?!kit$)", message: "Library code imports ../../../engine/kit (the full engine barrel imports the registries → circular)." },
            { regex: "^\\.\\./\\.\\./\\.\\./hamoudi", message: "Library components never touch the 3D source." },
          ],
        },
      ],
    },
  },
];
