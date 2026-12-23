# FastWhirl

[Project page](https://fastwhirl.github.io/) · [Paper](FastWhirl.pdf) · [Training and system identification code](https://github.com/JiajuYin/FastWhirl)

FastWhirl learns to reorient objects in a five-fingered hand. The project page includes physical demonstrations with nine objects, training curves and a synchronized comparison of real and simulated finger motion.

## Code

The FastWhirl repository contains the training, evaluation and export scripts. Clone it with submodules to include the [RevoSysID](https://github.com/BrainCoTech/RevoSysID) fitting tools. Access to the training repository is managed separately.

```sh
git clone --recurse-submodules https://github.com/JiajuYin/FastWhirl.git
```

## Results

- On one RTX 5090, a policy reached a 90% training score in simulation in 28.7 minutes on a sphere. Multi-object training took 3.09 hours on average across three runs. Hardware setup and evaluation are excluded.
- The identification test compares an unseen sequence of motor commands on the real and simulated hands without object contact. The 0.424° angle RMSE covers 21 joints and 36.34 seconds. The plot shows five MCP joints. The anonymous manuscript reports an earlier identification experiment.
- The gallery shows 105 selected turns across nine objects. The excerpts run at recorded speed and omit unsuccessful or ambiguous attempts. Adjacent turns from the same take stay together. The two camera streams are aligned at target changes. Each inset shows the target from its own viewpoint and turns green when the tracker reports that the object reached the target. These examples do not estimate a success rate.

Open any object to see both views. The Loop button controls replay. With reduced motion enabled, previews stay still until started and replay defaults to off.

## Website

Open `index.html` directly to preview the page. GitHub Pages serves the files from the root of `main`. The videos, figures, site scripts and font are local. See the [media credits](media/credits.txt) and [Inter license](media/Inter-OFL.txt).
