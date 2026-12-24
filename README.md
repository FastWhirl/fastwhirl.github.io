# FastWhirl: Accelerating and Stabilizing Policy Learning for In-Hand Manipulation

Jiaju Yin<sup>1,2,∗</sup> · Ke Zhang<sup>1,2,∗</sup> · Jie Tan<sup>2</sup> · Lixin Xu<sup>1,2</sup> · Renjing Xu<sup>1,†</sup>

<sup>1</sup> The Hong Kong University of Science and Technology (Guangzhou) · <sup>2</sup> BrainCo

<sup>∗</sup> Equal contribution · <sup>†</sup> Corresponding author

[Project page](https://fastwhirl.github.io/) · [Nine-page preprint](FastWhirl.pdf) · [GitHub](https://github.com/JiajuYin/FastWhirl)

FastWhirl learns to reorient objects in a five-fingered hand. The project page includes physical demonstrations with nine objects, training curves and a synchronized comparison of real and simulated finger motion.

## Code

The FastWhirl repository contains the training, evaluation and export scripts. Clone it with submodules to include the [RevoSysID](https://github.com/BrainCoTech/RevoSysID) fitting tools. Access to the training repository is managed separately.

```sh
git clone --recurse-submodules https://github.com/JiajuYin/FastWhirl.git
```

## Results

- On one RTX 5090, FastWhirl first reached 90% goal success on a simulated sphere after 28.7 minutes of training. Multi-object training reached the same threshold after 3.09 hours on average across three runs. Hardware setup and evaluation are excluded.
- The identification test compares an unseen sequence of motor commands on the real and simulated hands without object contact. The 0.424° angle RMSE covers 21 joints and 36.34 seconds. The plots show one MCP joint per finger. Each row includes a separate trace of the measured angle minus the simulated angle. The replay is separate from the tests in Table V.
- [Table III](FastWhirl.pdf#page=6) reports trial success on 15 unseen objects in simulation. The transfer evaluation uses separately selected checkpoints after additional training.
- [Table VI](FastWhirl.pdf#page=8) reports 170 successful trials out of 180 on the real hand. Each trial requires at least three consecutive goals and no drop in 20 seconds.
- The gallery shows 105 selected turns across nine objects. The excerpts run at recorded speed and omit unsuccessful or ambiguous attempts. Adjacent turns from the same take stay together. The two camera streams are aligned at target changes. Each inset shows the target from its own viewpoint and turns green when the tracker reports that the object reached the target. These examples do not estimate a success rate.

The film ends with a synchronized overhead inset and one side-view target for each grasp. Open any gallery object to see both camera views with their own projections. The Loop button controls replay. With reduced motion enabled, previews stay still until started and replay defaults to off.

## Website

Open `index.html` directly to preview the page. GitHub Pages serves the files from the root of `main`. The videos, figures, site scripts and font are local. See the [media credits](media/credits.txt) and [Inter license](media/Inter-OFL.txt).
