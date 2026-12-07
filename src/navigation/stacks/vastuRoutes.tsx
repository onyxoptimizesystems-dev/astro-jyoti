import React from 'react';
import {
  AddPlanScreen,
  AnalysisResultScreen,
  CreateProjectScreen,
  PlanEditorScreen,
  PlanReviewScreen,
  PlotSizeScreen,
  PlotQuestionsScreen,
  ProjectDetailScreen,
  VastuArticleScreen,
  VastuHomeScreen,
  VastuMuhuratScreen,
  VastuReferenceScreen,
  VastuTracePhotoScreen,
} from '@/screens/vastu';
import { modalScreen, reportScreen } from '../options';
import { ROUTES } from '../routes';
import { MainStack } from './MainStack';

export const vastuRoutes = (
  <MainStack.Group key="vastu">
    <MainStack.Screen name={ROUTES.VASTU_HOME} component={VastuHomeScreen} />
    <MainStack.Screen
      name={ROUTES.VASTU_KNOWLEDGE}
      component={VastuArticleScreen}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_CREATE_PROJECT}
      component={CreateProjectScreen}
      options={modalScreen}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_PROJECT}
      component={ProjectDetailScreen}
    />
    <MainStack.Screen name={ROUTES.VASTU_ADD_PLAN} component={AddPlanScreen} />
    <MainStack.Screen
      name={ROUTES.VASTU_PLOT_SIZE}
      component={PlotSizeScreen}
      options={modalScreen}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_PLAN_REVIEW}
      component={PlanReviewScreen}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_PLOT_QUESTIONS}
      component={PlotQuestionsScreen}
      options={modalScreen}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_PLAN_EDITOR}
      component={PlanEditorScreen}
      options={{ gestureEnabled: false }}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_ANALYSIS}
      component={AnalysisResultScreen}
      options={reportScreen}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_MUHURAT}
      component={VastuMuhuratScreen}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_TRACE_PHOTO}
      component={VastuTracePhotoScreen}
      options={{ gestureEnabled: false }}
    />
    <MainStack.Screen
      name={ROUTES.VASTU_REFERENCE}
      component={VastuReferenceScreen}
    />
  </MainStack.Group>
);
