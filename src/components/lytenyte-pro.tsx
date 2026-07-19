import "@1771technologies/lytenyte-pro/design.css";
import "@1771technologies/lytenyte-pro/shadcn.css";
import "@1771technologies/lytenyte-pro/grid.css";
import "@1771technologies/lytenyte-pro/components.css";
import { Grid } from "@1771technologies/lytenyte-pro";

export function LyteNyte<Spec extends Grid.GridSpec>(
  props: Grid.Props<Spec> &
    (undefined extends Spec["api"]
      ? unknown
      : {
          apiExtension:
            | ((incomplete: Grid.API<Spec>) => Spec["api"] | null)
            | Spec["api"];
        }),
) {
  return (
    <div className="ln-grid ln-shadcn h-full w-full">
      <Grid {...props} />
    </div>
  );
}
