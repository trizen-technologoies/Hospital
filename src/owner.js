import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import './styles/base.css';
import './styles/owner.css';

import { initDashboard } from './owner/dashboard.js';
import { personalisation, personalise } from './ui/personalise.js';

personalise(personalisation());
initDashboard();
