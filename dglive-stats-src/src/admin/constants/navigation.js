import InsightsIcon from '@mui/icons-material/Insights';
import { BASE_PATH } from '../../config/site';

export function getAdminNavItems() {
  return [{ label: 'Usage', icon: InsightsIcon, path: `${BASE_PATH}/` }];
}
