# FastWhirl: Accelerating and Stabilizing Policy Learning for In-Hand Manipulation

Jiaju Yin<sup>1,2,∗</sup> · Ke Zhang<sup>1,2,∗</sup> · Jie Tan<sup>2</sup> · Lixin Xu<sup>1,2</sup> · Renjing Xu<sup>1,†</sup>

<sup>1</sup> The Hong Kong University of Science and Technology (Guangzhou) · <sup>2</sup> BrainCo

<sup>∗</sup> Equal contribution · <sup>†</sup> Corresponding author

[Project page](https://fastwhirl.github.io/) · [arXiv PDF](https://arxiv.org/pdf/2612.39492) · [GitHub](https://github.com/JiajuYin/FastWhirl)

FastWhirl learns to reorient objects in a five-fingered hand. The project page includes physical demonstrations with nine objects, training curves and a synchronized comparison of real and simulated finger motion.

## Code

The FastWhirl repository contains the training, evaluation and export scripts. Clone it with submodules to include the [RevoSysID](https://github.com/BrainCoTech/RevoSysID) fitting tools.

```sh
git clone --recurse-submodules https://github.com/JiajuYin/FastWhirl.git
```

The [quick start](https://fastwhirl.github.io/#quickstart) runs the single-sphere training configuration and then exports a TorchScript actor. Run it from a checkout of the training repository after [installation](https://github.com/JiajuYin/FastWhirl#installation). The 5,000-iteration run can continue past the reported threshold. Hardware integration and evaluation are separate.

## Results

- On one RTX 5090, FastWhirl first reached 90% goal success on a simulated sphere after 28.7 minutes of training. Multi-object training reached the same threshold after 3.09 hours on average across three runs. Hardware setup and evaluation are excluded.
- The identification test compares an unseen sequence of motor commands on the real and simulated hands without object contact. The 0.424° angle RMSE covers 21 joints and 36.34 seconds. The six-second preview compares measured and simulated thumb MCP angles. At 4.50 s (33.00 s in the full replay), the 7× inset shows 27.39° and 28.28°. The 0.89° difference is a single sample. The full replay cycles through the fingers. The replay is separate from the tests in [Table V](https://arxiv.org/pdf/2612.39492#page=7).
- [Table III](https://arxiv.org/pdf/2612.39492#page=6) reports trial success on 15 unseen objects in simulation. The transfer evaluation uses separately selected checkpoints after additional training.
- [Table VI](https://arxiv.org/pdf/2612.39492#page=8) reports 170 successful trials out of 180 on the real hand. Each trial requires at least three consecutive goals and no drop in 20 seconds.
- The gallery shows 105 selected turns across nine objects. The excerpts run at recorded speed and omit unsuccessful or ambiguous attempts. Adjacent turns from the same take stay together. The two camera streams are aligned at target changes. Both views share the side-view target. Its border turns green when the tracker reports that the object reached the target. These examples do not estimate a success rate.

The film ends with a synchronized overhead inset and one side-view target for each grasp. The long gallery videos follow the same layout. The Loop button controls replay. With reduced motion enabled, previews stay still until started and replay defaults to off.

## Media

The opening loop uses a separate render of the yellow camera from simulated Revo3 trial 272. The real-world grid plays one composite preview, with individual full-length videos available on demand. The grid uses short continuous excerpts at recorded speed, briefly holding the final frame of each take. Each tile opens its original multi-view edit.

Watch film plays the 72-second V36 landscape or portrait cut. The player offers 720p and 1080p, and defaults to 720p on small screens and slower connections when detected. The five method views follow the film from 00:18 to 00:48. The identification section uses the same comparison at 00:32 and links to the uninterrupted replay. The extended hardware gallery keeps the original camera timings and all 105 turns. The twelve-sided die uses the updated palette in all 15 target views.

## Website

Open `index.html` directly to preview the page. GitHub Pages serves the files from the root of `main`. The videos, figures, site scripts and font are local. See the [media credits](media/credits.txt) and [Inter license](media/Inter-OFL.txt).
