# Migration from SDS to SD3

Sikt designsystem 2.0 (SDS) & Sikt designsystem 3.0 (SD3) does play nicely together. Meaning you can take the migration at your own pace, migrating one component at a time or one page at a time.

Base CSS on `:root` like `color` and `background-color` can be chosen by you which one has presidence by using CSS @layers.

```css
@layer reset, sds, my-own-more-specific-layer;

@import url("@sikt/sds-core") layer(sds);
@import url("@sikt/sds-button") layer(sds);
...
@import url("@sikt/sd3-design-system");
```

## Codemod

Automated migrations scripts can be found and used from the package [@sikt/sd3-codemod](../codemod/README.md).
