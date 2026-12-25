# Security

Please **don't open a public issue** for a security problem. Email **hello@nidanos.com** with "Security" in the subject, what you found, and how to reproduce it. We reply within 3 working days, and tell you when it's fixed.

Of most interest:
- reading or changing another learner's data;
- reading a learner's stored AI key;
- running code outside the sandbox;
- passing an exercise without producing the right output.

**Not a secret:** the curated courses' reference solutions and test inputs. They are in this repository's course files, and a learner can reach them in use too: live hints send the reference to the learner's own AI provider (which may log it on their account), and a program can learn the hidden inputs compiled into it. That only lets learners cheat themselves of practice. Expected outputs never enter the sandbox, and every verdict is decided on our server.

Please test only against your own copy (see the [README](README.md#run-it-yourself)), never against other people's accounts on the hosted site.
